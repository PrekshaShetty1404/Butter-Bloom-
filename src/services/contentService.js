import { assertSupabaseConfigured } from '../lib/supabaseClient';
import { slugify } from '../lib/formatters';
import { logAdminActivity } from './auditService';

export async function fetchWebsiteContent() {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('website_content')
    .select('*')
    .order('section_type', { ascending: true })
    .order('display_order', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function uploadContentImage(file) {
  const sb = assertSupabaseConfigured();
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
  const path = `content/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error: uploadErr } = await sb.storage
    .from('brand-content')
    .upload(path, file, { contentType: file.type, upsert: false });
  if (uploadErr) throw uploadErr;
  const { data } = sb.storage.from('brand-content').getPublicUrl(path);
  return { imageStoragePath: path, imageUrl: data.publicUrl };
}

export async function saveWebsiteContent(id, payload) {
  const sb = assertSupabaseConfigured();
  const title = payload.title.trim();
  const row = {
    section_type: payload.section_type,
    content_key: slugify(payload.content_key || `${payload.section_type}-${title}`),
    title,
    subtitle: payload.subtitle?.trim() || null,
    description: payload.description?.trim() || null,
    body_content: payload.body_content?.trim() || null,
    image_url: payload.image_url || null,
    image_storage_path: payload.image_storage_path || null,
    cta_label: payload.cta_label?.trim() || null,
    cta_destination: payload.cta_destination?.trim() || null,
    display_order: Number(payload.display_order || 0),
    is_active: Boolean(payload.is_active),
    publish_from: payload.publish_from || null,
    publish_until: payload.publish_until || null,
  };
  if (id) {
    const { data, error } = await sb.from('website_content').update(row).eq('id', id).select().single();
    if (error) throw error;
    await logAdminActivity('CONTENT_UPDATED', 'website_content', id, { content_key: data.content_key });
    return data;
  }
  const { data, error } = await sb.from('website_content').insert(row).select().single();
  if (error) throw error;
  await logAdminActivity('CONTENT_CREATED', 'website_content', data.id, { content_key: data.content_key });
  return data;
}

export async function deleteWebsiteContent(id) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('website_content').delete().eq('id', id);
  if (error) throw error;
  await logAdminActivity('CONTENT_DELETED', 'website_content', id, {});
}
