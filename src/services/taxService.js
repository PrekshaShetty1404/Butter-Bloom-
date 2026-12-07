import { assertSupabaseConfigured } from '../lib/supabaseClient';
import { slugify } from '../lib/formatters';
import { logAdminActivity } from './auditService';

export async function fetchTaxData() {
  const sb = assertSupabaseConfigured();
  const [catRes, cfgRes] = await Promise.all([
    sb.from('tax_categories').select('*').order('name', { ascending: true }),
    sb
      .from('tax_configurations')
      .select('*, tax_category:tax_categories(id, name, code, hsn_sac_code)')
      .order('created_at', { ascending: false }),
  ]);
  if (catRes.error) throw catRes.error;
  if (cfgRes.error) throw cfgRes.error;
  return { categories: catRes.data || [], configurations: cfgRes.data || [] };
}

export async function saveTaxCategory(id, payload) {
  const sb = assertSupabaseConfigured();
  const row = {
    name: payload.name.trim(),
    code: slugify(payload.code || payload.name).toUpperCase(),
    hsn_sac_code: payload.hsn_sac_code?.trim() || null,
    description: payload.description?.trim() || null,
    is_active: Boolean(payload.is_active),
  };
  if (id) {
    const { data, error } = await sb.from('tax_categories').update(row).eq('id', id).select().single();
    if (error) throw error;
    await logAdminActivity('TAX_CATEGORY_UPDATED', 'tax_categories', id, { code: data.code });
    return data;
  }
  const { data, error } = await sb.from('tax_categories').insert(row).select().single();
  if (error) throw error;
  await logAdminActivity('TAX_CATEGORY_CREATED', 'tax_categories', data.id, { code: data.code });
  return data;
}

export async function deleteTaxCategory(id) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('tax_categories').delete().eq('id', id);
  if (error) throw error;
  await logAdminActivity('TAX_CATEGORY_DELETED', 'tax_categories', id, {});
}

export async function saveTaxConfiguration(id, payload) {
  const sb = assertSupabaseConfigured();
  const row = {
    tax_category_id: payload.tax_category_id,
    tax_name: payload.tax_name.trim(),
    cgst_rate: Number(payload.cgst_rate || 0),
    sgst_rate: Number(payload.sgst_rate || 0),
    igst_rate: Number(payload.igst_rate || 0),
    is_tax_inclusive: Boolean(payload.is_tax_inclusive),
    applicability: payload.applicability || 'all_products',
    effective_from: payload.effective_from || null,
    effective_until: payload.effective_until || null,
    is_active: Boolean(payload.is_active && payload.owner_approved),
    owner_approved: Boolean(payload.owner_approved),
    notes: payload.notes?.trim() || null,
  };
  if (id) {
    const { data, error } = await sb.from('tax_configurations').update(row).eq('id', id).select().single();
    if (error) throw error;
    await logAdminActivity('TAX_CONFIG_UPDATED', 'tax_configurations', id, {
      tax_name: data.tax_name,
      owner_approved: data.owner_approved,
      is_active: data.is_active,
    });
    return data;
  }
  const { data, error } = await sb.from('tax_configurations').insert(row).select().single();
  if (error) throw error;
  await logAdminActivity('TAX_CONFIG_CREATED', 'tax_configurations', data.id, {
    tax_name: data.tax_name,
    owner_approved: data.owner_approved,
  });
  return data;
}

export async function deleteTaxConfiguration(id) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('tax_configurations').delete().eq('id', id);
  if (error) throw error;
  await logAdminActivity('TAX_CONFIG_DELETED', 'tax_configurations', id, {});
}
