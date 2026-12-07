import { assertSupabaseConfigured } from '../lib/supabaseClient';
import { slugify } from '../lib/formatters';
import { logAdminActivity } from './auditService';

export async function fetchCouponsAndPromotions() {
  const sb = assertSupabaseConfigured();
  const [couponsRes, promosRes] = await Promise.all([
    sb.from('coupons').select('*').order('created_at', { ascending: false }),
    sb.from('promotions').select('*, coupon:coupons(id, code)').order('display_order', { ascending: true }),
  ]);
  if (couponsRes.error) throw couponsRes.error;
  if (promosRes.error) throw promosRes.error;
  return { coupons: couponsRes.data || [], promotions: promosRes.data || [] };
}

export async function saveCoupon(id, payload) {
  const sb = assertSupabaseConfigured();
  const code = String(payload.code || '').trim().toUpperCase();
  if (!code) throw new Error('Coupon code is required.');
  const discountType = payload.discount_type || 'percentage';
  const discountVal = Number(payload.discount_value || 0);
  if (discountType === 'percentage' && discountVal > 100) {
    throw new Error('Percentage discount cannot exceed 100%.');
  }

  const row = {
    code,
    description: payload.description?.trim() || null,
    discount_type: discountType,
    discount_value: discountVal,
    min_order_amount: Number(payload.min_order_amount || 0),
    max_discount_amount:
      payload.max_discount_amount === '' || payload.max_discount_amount === null
        ? null
        : Number(payload.max_discount_amount),
    usage_limit:
      payload.usage_limit === '' || payload.usage_limit === null ? null : Number(payload.usage_limit),
    per_customer_limit:
      payload.per_customer_limit === '' || payload.per_customer_limit === null
        ? null
        : Number(payload.per_customer_limit),
    valid_from: payload.valid_from || null,
    valid_until: payload.valid_until || null,
    is_active: payload.is_active !== false,
  };

  if (id) {
    const { data, error } = await sb.from('coupons').update(row).eq('id', id).select().single();
    if (error) throw error;
    await logAdminActivity('COUPON_UPDATED', 'coupons', id, { code: data.code });
    return data;
  }
  const { data, error } = await sb.from('coupons').insert(row).select().single();
  if (error) throw error;
  await logAdminActivity('COUPON_CREATED', 'coupons', data.id, { code: data.code });
  return data;
}

export async function deleteCoupon(id) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('coupons').delete().eq('id', id);
  if (error) throw error;
  await logAdminActivity('COUPON_DELETED', 'coupons', id, {});
}

export async function savePromotion(id, payload) {
  const sb = assertSupabaseConfigured();
  const title = payload.title.trim();
  const row = {
    title,
    slug: slugify(payload.slug || title),
    promotion_type: payload.promotion_type || 'seasonal_offer',
    badge_text: payload.badge_text?.trim() || null,
    description: payload.description?.trim() || null,
    banner_image_url: payload.banner_image_url?.trim() || null,
    cta_label: payload.cta_label?.trim() || null,
    cta_destination: payload.cta_destination?.trim() || null,
    coupon_id: payload.coupon_id || null,
    starts_at: payload.starts_at || null,
    ends_at: payload.ends_at || null,
    display_order: Number(payload.display_order || 0),
    is_active: Boolean(payload.is_active),
  };
  if (id) {
    const { data, error } = await sb.from('promotions').update(row).eq('id', id).select().single();
    if (error) throw error;
    await logAdminActivity('PROMOTION_UPDATED', 'promotions', id, { title: data.title });
    return data;
  }
  const { data, error } = await sb.from('promotions').insert(row).select().single();
  if (error) throw error;
  await logAdminActivity('PROMOTION_CREATED', 'promotions', data.id, { title: data.title });
  return data;
}

export async function deletePromotion(id) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('promotions').delete().eq('id', id);
  if (error) throw error;
  await logAdminActivity('PROMOTION_DELETED', 'promotions', id, {});
}
