import { assertSupabaseConfigured } from '../lib/supabaseClient';
import { logAdminActivity } from './auditService';

export async function fetchPriceRules() {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('product_price_rules')
    .select('*, product:products(id, name, selling_price), category:categories(id, name)')
    .order('priority', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function savePriceRule(id, payload) {
  const sb = assertSupabaseConfigured();
  const row = {
    rule_name: payload.rule_name.trim(),
    product_id: payload.product_id || null,
    category_id: payload.category_id || null,
    rule_scope: payload.rule_scope || 'product_promo',
    discount_type: payload.discount_type || 'percentage',
    discount_value: Number(payload.discount_value || 0),
    promo_selling_price:
      payload.promo_selling_price === '' || payload.promo_selling_price === null
        ? null
        : Number(payload.promo_selling_price),
    valid_from: payload.valid_from || null,
    valid_until: payload.valid_until || null,
    priority: Number(payload.priority || 0),
    is_active: payload.is_active !== false,
  };
  if (id) {
    const { data, error } = await sb.from('product_price_rules').update(row).eq('id', id).select().single();
    if (error) throw error;
    await logAdminActivity('PRICE_RULE_UPDATED', 'product_price_rules', id, { rule_name: data.rule_name });
    return data;
  }
  const { data, error } = await sb.from('product_price_rules').insert(row).select().single();
  if (error) throw error;
  await logAdminActivity('PRICE_RULE_CREATED', 'product_price_rules', data.id, { rule_name: data.rule_name });
  return data;
}

export async function deletePriceRule(id) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('product_price_rules').delete().eq('id', id);
  if (error) throw error;
  await logAdminActivity('PRICE_RULE_DELETED', 'product_price_rules', id, {});
}

export async function updateProductDirectPricing(productId, { selling_price, mrp_price }) {
  const sb = assertSupabaseConfigured();
  const sp = Number(selling_price);
  const mrp = mrp_price === '' || mrp_price === null ? null : Number(mrp_price);
  if (mrp !== null && mrp < sp) {
    throw new Error('MRP cannot be less than selling price.');
  }
  const { data, error } = await sb
    .from('products')
    .update({ selling_price: sp, mrp_price: mrp })
    .eq('id', productId)
    .select()
    .single();
  if (error) throw error;
  await logAdminActivity('PRODUCT_PRICE_UPDATED', 'products', productId, { selling_price: sp, mrp_price: mrp });
  return data;
}
