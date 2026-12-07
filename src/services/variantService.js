import { assertSupabaseConfigured } from '../lib/supabaseClient';
import { slugify } from '../lib/formatters';
import { logAdminActivity } from './auditService';

export async function fetchOptionsWithValues() {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('product_options')
    .select('*, values:product_option_values(*)')
    .order('display_order', { ascending: true });
  if (error) throw error;
  return (data || []).map((opt) => ({
    ...opt,
    values: (opt.values || []).sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)),
  }));
}

export async function saveProductOption(id, payload) {
  const sb = assertSupabaseConfigured();
  const row = {
    name: payload.name.trim(),
    code: slugify(payload.code || payload.name).replace(/-/g, '_'),
    option_category: payload.option_category,
    input_type: payload.input_type || 'single_select',
    description: payload.description?.trim() || null,
    is_active: payload.is_active !== false,
    display_order: Number(payload.display_order || 0),
  };
  if (id) {
    const { data, error } = await sb.from('product_options').update(row).eq('id', id).select().single();
    if (error) throw error;
    await logAdminActivity('OPTION_UPDATED', 'product_options', id, { name: data.name });
    return data;
  }
  const { data, error } = await sb.from('product_options').insert(row).select().single();
  if (error) throw error;
  await logAdminActivity('OPTION_CREATED', 'product_options', data.id, { name: data.name });
  return data;
}

export async function deleteProductOption(id) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('product_options').delete().eq('id', id);
  if (error) throw error;
  await logAdminActivity('OPTION_DELETED', 'product_options', id, {});
}

export async function saveOptionValue(id, payload) {
  const sb = assertSupabaseConfigured();
  const row = {
    option_id: payload.option_id,
    label: payload.label.trim(),
    value_code: slugify(payload.value_code || payload.label).replace(/-/g, '_'),
    swatch_hex: payload.swatch_hex?.trim() || null,
    additional_charge: Number(payload.additional_charge || 0),
    is_active: payload.is_active !== false,
    requires_quote: Boolean(payload.requires_quote),
    display_order: Number(payload.display_order || 0),
  };
  if (id) {
    const { data, error } = await sb.from('product_option_values').update(row).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await sb.from('product_option_values').insert(row).select().single();
  if (error) throw error;
  return data;
}

export async function deleteOptionValue(id) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('product_option_values').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchProductOptionAssignments(productId) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('product_option_assignments')
    .select('*, option:product_options(id, name, option_category), assigned_values:product_assigned_option_values(*)')
    .eq('product_id', productId)
    .order('display_order', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function assignOptionToProduct(productId, optionId, isRequired = false) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('product_option_assignments')
    .upsert({ product_id: productId, option_id: optionId, is_required: isRequired }, { onConflict: 'product_id,option_id' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function removeOptionAssignment(assignmentId) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('product_option_assignments').delete().eq('id', assignmentId);
  if (error) throw error;
}

export async function fetchProductVariants(productId) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('product_variants')
    .select('*')
    .eq('product_id', productId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function saveProductVariant(id, payload) {
  const sb = assertSupabaseConfigured();
  const row = {
    product_id: payload.product_id,
    sku: payload.sku?.trim() || null,
    variant_label: payload.variant_label.trim(),
    selling_price:
      payload.selling_price === '' || payload.selling_price === null ? null : Number(payload.selling_price),
    additional_charge: Number(payload.additional_charge || 0),
    track_stock: Boolean(payload.track_stock),
    stock_quantity: Number(payload.stock_quantity || 0),
    is_available: payload.is_available !== false,
    is_default: Boolean(payload.is_default),
  };
  if (id) {
    const { data, error } = await sb.from('product_variants').update(row).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await sb.from('product_variants').insert(row).select().single();
  if (error) throw error;
  return data;
}

export async function deleteProductVariant(id) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('product_variants').delete().eq('id', id);
  if (error) throw error;
}
