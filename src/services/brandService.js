import { assertSupabaseConfigured } from '../lib/supabaseClient';
import { logAdminActivity } from './auditService';

export async function fetchBrandSettings() {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('brand_settings')
    .select('*')
    .eq('singleton_key', 'butter_and_bloom')
    .single();
  if (error) throw error;
  return data;
}

export async function uploadBrandLogo(file) {
  const sb = assertSupabaseConfigured();
  const ext = (file.name.split('.').pop() || 'png').toLowerCase();
  const path = `brand/logo-${Date.now()}.${ext}`;
  const { error: uploadErr } = await sb.storage
    .from('brand-content')
    .upload(path, file, { contentType: file.type, upsert: false });
  if (uploadErr) throw uploadErr;
  const { data } = sb.storage.from('brand-content').getPublicUrl(path);
  return { logoPath: path, logoUrl: data.publicUrl };
}

export async function updateBrandSettings(id, payload) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('brand_settings')
    .update({
      brand_name: payload.brand_name.trim(),
      tagline: payload.tagline.trim(),
      brand_description: payload.brand_description?.trim() || null,
      logo_url: payload.logo_url || null,
      logo_storage_path: payload.logo_storage_path || null,
      brand_email: payload.brand_email?.trim() || null,
      brand_phone: payload.brand_phone?.trim() || null,
      whatsapp_number: payload.whatsapp_number?.trim() || null,
      address_text: payload.address_text?.trim() || null,
      social_links: payload.social_links || {},
      presentation_settings: payload.presentation_settings || {},
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  await logAdminActivity('BRAND_SETTINGS_UPDATED', 'brand_settings', id, { brand_name: data.brand_name });
  return data;
}
