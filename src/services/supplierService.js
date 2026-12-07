import { assertSupabaseConfigured } from '../lib/supabaseClient';
import { logAdminActivity } from './auditService';

export async function fetchSuppliers({ search = '', supplierType = '', activeOnly = '' } = {}) {
  const sb = assertSupabaseConfigured();
  let q = sb.from('suppliers').select('*').order('created_at', { ascending: false });
  if (search.trim()) {
    const s = search.trim();
    q = q.or(`supplier_name.ilike.%${s}%,contact_person.ilike.%${s}%,materials_supplied.ilike.%${s}%`);
  }
  if (supplierType) q = q.eq('supplier_type', supplierType);
  if (activeOnly === 'active') q = q.eq('is_active', true);
  if (activeOnly === 'inactive') q = q.eq('is_active', false);
  const { data, error } = await q;
  if (error) throw error;
  return data || [];
}

export async function saveSupplier(id, payload) {
  const sb = assertSupabaseConfigured();
  const row = {
    supplier_name: payload.supplier_name.trim(),
    contact_person: payload.contact_person?.trim() || null,
    phone: payload.phone?.trim() || null,
    email: payload.email?.trim() || null,
    address: payload.address?.trim() || null,
    supplier_type: payload.supplier_type || 'baking_ingredients',
    materials_supplied: payload.materials_supplied?.trim() || null,
    notes: payload.notes?.trim() || null,
    is_active: payload.is_active !== false,
  };
  if (id) {
    const { data, error } = await sb.from('suppliers').update(row).eq('id', id).select().single();
    if (error) throw error;
    await logAdminActivity('SUPPLIER_UPDATED', 'suppliers', id, { supplier_name: data.supplier_name });
    return data;
  }
  const { data, error } = await sb.from('suppliers').insert(row).select().single();
  if (error) throw error;
  await logAdminActivity('SUPPLIER_CREATED', 'suppliers', data.id, { supplier_name: data.supplier_name });
  return data;
}

export async function deleteSupplier(id) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('suppliers').delete().eq('id', id);
  if (error) throw error;
  await logAdminActivity('SUPPLIER_DELETED', 'suppliers', id, {});
}
