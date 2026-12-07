import { assertSupabaseConfigured } from '../lib/supabaseClient';
import { logAdminActivity } from './auditService';

export async function fetchBusinessSettings() {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('business_settings')
    .select('*')
    .eq('singleton_key', 'default')
    .single();
  if (error) throw error;
  return data;
}

export async function updateBusinessSettings(id, payload) {
  const sb = assertSupabaseConfigured();
  const updates = {
    business_region: payload.business_region || 'IN',
    default_currency: payload.default_currency || 'INR',
    currency_confirmed: Boolean(payload.currency_confirmed),
    timezone: payload.timezone || 'Asia/Kolkata',
    business_hours: payload.business_hours || {},
    public_contact_email: payload.public_contact_email?.trim() || null,
    public_contact_phone: payload.public_contact_phone?.trim() || null,
    whatsapp_contact_url: payload.whatsapp_contact_url?.trim() || null,
    default_lead_time_hours: Number(payload.default_lead_time_hours ?? 24),
    advance_booking_days: Number(payload.advance_booking_days ?? 30),
    daily_baking_capacity_limit:
      payload.daily_baking_capacity_limit === '' || payload.daily_baking_capacity_limit === null
        ? null
        : Number(payload.daily_baking_capacity_limit),
    daily_capacity_mode: payload.daily_capacity_mode || 'order_count',
    min_order_value: Number(payload.min_order_value || 0),
    enable_cod: Boolean(payload.enable_cod),
    enable_pay_on_pickup: Boolean(payload.enable_pay_on_pickup),
    gst_enabled: Boolean(payload.gst_enabled),
    gst_registration_status: payload.gst_registration_status || 'undecided',
    seo_title: payload.seo_title?.trim() || null,
    seo_description: payload.seo_description?.trim() || null,
    seo_keywords: payload.seo_keywords?.trim() || null,
    social_links: payload.social_links || {},
  };

  const { data, error } = await sb
    .from('business_settings')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  await logAdminActivity('BUSINESS_SETTINGS_UPDATED', 'business_settings', id, {
    default_currency: data.default_currency,
    timezone: data.timezone,
  });
  return data;
}
