import { createClient } from '@supabase/supabase-js';
import { assertSupabaseConfigured } from '../lib/supabaseClient';
import { logAdminActivity } from './auditService';

export async function fetchStaffAndRoles() {
  const sb = assertSupabaseConfigured();
  const [profilesRes, rolesRes, permsRes, rolePermsRes, userRolesRes] = await Promise.all([
    sb.from('user_profiles').select('*').order('created_at', { ascending: false }),
    sb.from('roles').select('*').order('role_key', { ascending: true }),
    sb.from('permissions').select('*').order('module_name', { ascending: true }),
    sb.from('role_permissions').select('*'),
    sb.from('user_roles').select('*, role:roles(id, role_key, display_name)'),
  ]);

  if (profilesRes.error) throw profilesRes.error;
  if (rolesRes.error) throw rolesRes.error;
  if (permsRes.error) throw permsRes.error;
  if (rolePermsRes.error) throw rolePermsRes.error;
  if (userRolesRes.error) throw userRolesRes.error;

  const rolesByUser = new Map();
  for (const ur of userRolesRes.data || []) {
    if (!rolesByUser.has(ur.user_id)) rolesByUser.set(ur.user_id, []);
    rolesByUser.get(ur.user_id).push(ur);
  }

  const users = (profilesRes.data || []).map((u) => ({
    ...u,
    assigned_roles: (rolesByUser.get(u.id) || []).map((ur) => ({
      ...ur,
      role: Array.isArray(ur.role) ? ur.role[0] : ur.role,
    })),
  }));

  return {
    users,
    roles: rolesRes.data || [],
    permissions: permsRes.data || [],
    rolePermissions: rolePermsRes.data || [],
  };
}

export async function updateUserProfileAdmin(userId, { full_name, phone, is_active, is_staff, notes }) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('user_profiles')
    .update({
      full_name: full_name.trim(),
      phone: phone?.trim() || null,
      is_active: Boolean(is_active),
      is_staff: Boolean(is_staff),
      notes: notes?.trim() || null,
    })
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  await logAdminActivity('STAFF_PROFILE_UPDATED', 'user_profiles', userId, { is_active, is_staff });
  return data;
}

export async function assignUserRole(
  userId,
  roleId,
  { isActive = true, assignedBy = null, removeCustomerRole = true } = {}
) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('user_roles')
    .upsert(
      { user_id: userId, role_id: roleId, is_active: isActive, assigned_by: assignedBy },
      { onConflict: 'user_id,role_id' }
    )
    .select('*, role:roles(role_key)')
    .single();
  if (error) throw error;

  const assignedKey = Array.isArray(data.role) ? data.role[0]?.role_key : data.role?.role_key;
  if (removeCustomerRole && assignedKey && assignedKey !== 'customer') {
    const { data: custRole } = await sb
      .from('roles')
      .select('id')
      .eq('role_key', 'customer')
      .maybeSingle();
    if (custRole?.id) {
      await sb.from('user_roles').delete().eq('user_id', userId).eq('role_id', custRole.id);
    }
  }

  await logAdminActivity('USER_ROLE_UPDATED', 'user_roles', data.id, {
    user_id: userId,
    role_id: roleId,
    role_key: assignedKey,
    is_active: isActive,
  });
  return data;
}

export async function removeUserRole(userRoleId) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('user_roles').delete().eq('id', userRoleId);
  if (error) throw error;
  await logAdminActivity('USER_ROLE_REMOVED', 'user_roles', userRoleId, {});
}

export async function createStaffAccount({ fullName, email, phone, password, roleId, notes, assignedBy }) {
  const sb = assertSupabaseConfigured();
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    import.meta.env.VITE_SUPABASE_ANON_KEY;

  // Ephemeral non-persisting client so the signed-in Admin session is never overwritten
  const ephemeral = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  const { data: signUpData, error: signUpErr } = await ephemeral.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { full_name: fullName.trim(), phone: phone?.trim() || '' },
    },
  });

  if (signUpErr) throw signUpErr;
  const newUserId = signUpData?.user?.id;
  if (!newUserId) {
    throw new Error('Unable to create user in Supabase Auth.');
  }

  // Wait briefly for handle_new_auth_user trigger to insert user_profiles
  let profileReady = false;
  for (let i = 0; i < 6; i += 1) {
    const { data: prof } = await sb
      .from('user_profiles')
      .select('id')
      .eq('id', newUserId)
      .maybeSingle();
    if (prof) {
      profileReady = true;
      break;
    }
    await new Promise((r) => setTimeout(r, 350));
  }

  if (!profileReady) {
    throw new Error(
      'Auth user created, but user_profiles sync did not complete in time. Check Supabase Auth settings or refresh.'
    );
  }

  await updateUserProfileAdmin(newUserId, {
    full_name: fullName,
    phone,
    is_active: true,
    is_staff: true,
    notes,
  });

  if (roleId) {
    await assignUserRole(newUserId, roleId, {
      isActive: true,
      assignedBy,
      removeCustomerRole: true,
    });
  }

  return {
    userId: newUserId,
    needsEmailConfirmation: !signUpData.session,
  };
}

export async function toggleRolePermission(roleId, permissionId, isAllowed, updatedBy = null) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('role_permissions')
    .upsert(
      { role_id: roleId, permission_id: permissionId, is_allowed: isAllowed, updated_by: updatedBy },
      { onConflict: 'role_id,permission_id' }
    )
    .select()
    .single();
  if (error) throw error;
  await logAdminActivity('ROLE_PERMISSION_CHANGED', 'role_permissions', data.id, {
    role_id: roleId,
    permission_id: permissionId,
    is_allowed: isAllowed,
  });
  return data;
}
