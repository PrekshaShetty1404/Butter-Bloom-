import { assertSupabaseConfigured } from '../lib/supabaseClient';
import { slugify } from '../lib/formatters';
import { logAdminActivity } from './auditService';

export async function fetchCategories() {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('categories')
    .select('*')
    .order('display_order', { ascending: true })
    .order('name', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function uploadCategoryImage(file) {
  const sb = assertSupabaseConfigured();
  const ext = (file.name.split('.').pop() || 'png').toLowerCase();
  const path = `categories/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error: uploadError } = await sb.storage
    .from('brand-content')
    .upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) throw uploadError;

  const { data } = sb.storage.from('brand-content').getPublicUrl(path);
  return { imagePath: path, imageUrl: data.publicUrl };
}

export async function createCategory(payload) {
  const sb = assertSupabaseConfigured();
  const name = payload.name.trim();
  const slug = slugify(payload.slug || name);
  const row = {
    name,
    slug,
    parent_id: payload.parent_id || null,
    description: payload.description?.trim() || null,
    image_url: payload.image_url || null,
    image_path: payload.image_path || null,
    display_order: Number(payload.display_order || 0),
    is_active: payload.is_active !== false,
  };

  const { data, error } = await sb.from('categories').insert(row).select().single();
  if (error) throw error;
  await logAdminActivity('CATEGORY_CREATED', 'categories', data.id, { name: data.name, slug: data.slug });
  return data;
}

export async function updateCategory(id, payload) {
  const sb = assertSupabaseConfigured();
  if (payload.parent_id === id) {
    throw new Error('A category cannot be its own parent.');
  }
  const name = payload.name.trim();
  const slug = slugify(payload.slug || name);
  const updates = {
    name,
    slug,
    parent_id: payload.parent_id || null,
    description: payload.description?.trim() || null,
    image_url: payload.image_url || null,
    image_path: payload.image_path || null,
    display_order: Number(payload.display_order || 0),
    is_active: payload.is_active !== false,
  };

  const { data, error } = await sb
    .from('categories')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  await logAdminActivity('CATEGORY_UPDATED', 'categories', id, { name: data.name, is_active: data.is_active });
  return data;
}

export async function deleteCategory(id) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('categories').delete().eq('id', id);
  if (error) throw error;
  await logAdminActivity('CATEGORY_DELETED', 'categories', id, {});
}

export async function fetchCollections() {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('collections')
    .select('*')
    .order('display_order', { ascending: true })
    .order('name', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function saveCollection(id, payload) {
  const sb = assertSupabaseConfigured();
  const name = payload.name.trim();
  const row = {
    name,
    slug: slugify(payload.slug || name),
    description: payload.description?.trim() || null,
    is_featured: Boolean(payload.is_featured),
    is_active: payload.is_active !== false,
    display_order: Number(payload.display_order || 0),
  };
  if (id) {
    const { data, error } = await sb.from('collections').update(row).eq('id', id).select().single();
    if (error) throw error;
    await logAdminActivity('COLLECTION_UPDATED', 'collections', id, { name: data.name });
    return data;
  }
  const { data, error } = await sb.from('collections').insert(row).select().single();
  if (error) throw error;
  await logAdminActivity('COLLECTION_CREATED', 'collections', data.id, { name: data.name });
  return data;
}

export async function deleteCollection(id) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('collections').delete().eq('id', id);
  if (error) throw error;
  await logAdminActivity('COLLECTION_DELETED', 'collections', id, {});
}
