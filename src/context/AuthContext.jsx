import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

const AuthContext = createContext(null);

const ADMIN_ROLE_KEYS = new Set(['super_admin', 'admin']);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [customerRecord, setCustomerRecord] = useState(null);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const clearAuthState = useCallback(() => {
    setUser(null);
    setProfile(null);
    setCustomerRecord(null);
    setRoles([]);
    setPermissions([]);
  }, []);

  const loadSessionContext = useCallback(
    async (authUser) => {
      if (!supabase || !authUser) {
        clearAuthState();
        return { authenticated: false, isAdmin: false };
      }

      const [profileRes, rolesRes, custRes] = await Promise.all([
        supabase
          .from('user_profiles')
          .select('id, email, full_name, phone, avatar_url, is_active, is_staff')
          .eq('id', authUser.id)
          .maybeSingle(),
        supabase
          .from('user_roles')
          .select('is_active, roles(id, role_key, display_name, is_active)')
          .eq('user_id', authUser.id)
          .eq('is_active', true),
        supabase
          .from('customers')
          .select('*')
          .eq('user_id', authUser.id)
          .maybeSingle(),
      ]);

      if (profileRes.error) {
        console.error('Profile lookup error:', profileRes.error);
      }

      const userProfile = profileRes.data;
      if (userProfile && userProfile.is_active === false) {
        return {
          authenticated: false,
          isAdmin: false,
          reason: 'This account has been deactivated. Please contact Butter & Bloom.',
        };
      }

      const activeRoles = (rolesRes.data || [])
        .map((row) => (Array.isArray(row.roles) ? row.roles[0] : row.roles))
        .filter((role) => role && role.is_active !== false);

      const userIsAdmin = activeRoles.some((r) => ADMIN_ROLE_KEYS.has(r.role_key));

      let grantedPerms = [];
      if (userIsAdmin) {
        const roleIds = activeRoles.map((r) => r.id);
        if (roleIds.length > 0) {
          const { data: permRows } = await supabase
            .from('role_permissions')
            .select('is_allowed, permissions(permission_key)')
            .in('role_id', roleIds)
            .eq('is_allowed', true);

          grantedPerms = (permRows || [])
            .map((p) =>
              Array.isArray(p.permissions)
                ? p.permissions[0]?.permission_key
                : p.permissions?.permission_key
            )
            .filter(Boolean);
        }
      }

      setUser(authUser);
      setProfile(
        userProfile || {
          id: authUser.id,
          email: authUser.email,
          full_name: authUser.user_metadata?.full_name || '',
        }
      );
      setCustomerRecord(custRes.data || null);
      setRoles(activeRoles);
      setPermissions(Array.from(new Set(grantedPerms)));
      setAuthError('');

      return { authenticated: true, isAdmin: userIsAdmin };
    },
    [clearAuthState]
  );

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    const init = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        const currentUser = data?.session?.user;
        if (currentUser) {
          const res = await loadSessionContext(currentUser);
          if (!res.authenticated && mounted) {
            await supabase.auth.signOut();
            clearAuthState();
            setAuthError(res.reason || 'Account disabled.');
          }
        } else if (mounted) {
          clearAuthState();
        }
      } catch (err) {
        console.error('Session init failed:', err);
        if (mounted) clearAuthState();
      } finally {
        if (mounted) setLoading(false);
      }
    };

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;
      if (event === 'SIGNED_OUT' || !session?.user) {
        clearAuthState();
        return;
      }
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        const res = await loadSessionContext(session.user);
        if (!res.authenticated && mounted) {
          await supabase.auth.signOut();
          clearAuthState();
          setAuthError(res.reason || 'Account disabled.');
        }
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [clearAuthState, loadSessionContext]);

  // Admin Portal Sign-In (strictly requires super_admin or admin role)
  const signIn = async (email, password) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    setAuthError('');
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;

    const res = await loadSessionContext(data.user);
    if (!res.authenticated || !res.isAdmin) {
      await supabase.auth.signOut();
      clearAuthState();
      throw new Error(
        res.reason || 'Access denied. This account does not have Administrator privileges.'
      );
    }
    return data.user;
  };

  // Customer Sign-In (allows any active customer or user account)
  const signInCustomer = async (email, password) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    setAuthError('');
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;

    const res = await loadSessionContext(data.user);
    if (!res.authenticated) {
      await supabase.auth.signOut();
      clearAuthState();
      throw new Error(res.reason || 'Account is deactivated.');
    }
    return data.user;
  };

  // Customer Registration (handle_new_auth_user trigger strictly assigns 'customer' role)
  const signUpCustomer = async ({ fullName, email, phone, password }) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim(), phone: phone?.trim() || '' },
      },
    });
    if (error) throw error;

    if (data.user && data.session) {
      await supabase
        .from('user_profiles')
        .update({ full_name: fullName.trim(), phone: phone?.trim() || null })
        .eq('id', data.user.id);

      await supabase
        .from('customers')
        .upsert(
          {
            user_id: data.user.id,
            full_name: fullName.trim(),
            email: email.trim(),
            phone: phone?.trim() || null,
          },
          { onConflict: 'user_id' }
        );

      await loadSessionContext(data.user);
    }

    return data;
  };

  const updateCustomerProfile = async ({ fullName, phone }) => {
    if (!supabase || !user) throw new Error('Sign in required.');
    const { error: upErr } = await supabase
      .from('user_profiles')
      .update({ full_name: fullName.trim(), phone: phone?.trim() || null })
      .eq('id', user.id);
    if (upErr) throw upErr;

    const { error: custErr } = await supabase
      .from('customers')
      .upsert(
        {
          user_id: user.id,
          full_name: fullName.trim(),
          email: user.email,
          phone: phone?.trim() || null,
        },
        { onConflict: 'user_id' }
      );
    if (custErr) console.warn('Customer row sync warning:', custErr.message);

    await loadSessionContext(user);
  };

  const signOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    clearAuthState();
  };

  const sendPasswordReset = async (email, redirectPath = '/reset-password') => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const redirectTo = `${window.location.origin}${redirectPath}`;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    if (error) throw error;
  };

  const updatePassword = async (newPassword) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  };

  const isSuperAdmin = roles.some((r) => r.role_key === 'super_admin');
  const isAdmin = roles.some((r) => ADMIN_ROLE_KEYS.has(r.role_key));
  const hasPermission = (key) => isSuperAdmin || isAdmin || permissions.includes(key);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        customerRecord,
        roles,
        permissions,
        loading,
        authError,
        isAdmin,
        isSuperAdmin,
        hasPermission,
        signIn,
        signInCustomer,
        signUpCustomer,
        updateCustomerProfile,
        signOut,
        sendPasswordReset,
        updatePassword,
        refreshProfile: () => (user ? loadSessionContext(user) : Promise.resolve()),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
