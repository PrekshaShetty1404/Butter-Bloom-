import { assertSupabaseConfigured } from '../lib/supabaseClient';
import { slugify } from '../lib/formatters';
import { logAdminActivity } from './auditService';

export async function fetchProducts({
  search = '',
  categoryId = '',
  productType = '',
  status = '',
  sortBy = 'created_at',
  sortAsc = false,
  page = 1,
  pageSize = 15,
} = {}) {
  const sb = assertSupabaseConfigured();
  let query = sb
    .from('products')
    .select(
      `
      *,
      category:categories!products_category_id_fkey(id, name),
      subcategory:categories!products_subcategory_id_fkey(id, name),
      product_images(id, storage_path, image_url, alt_text, is_primary, display_order),
      product_collections(collection_id)
      `,
      { count: 'exact' }
    );

  if (search.trim()) {
    const q = search.trim();
    query = query.or(`name.ilike.%${q}%,sku.ilike.%${q}%,slug.ilike.%${q}%`);
  }
  if (categoryId) query = query.eq('category_id', categoryId);
  if (productType) query = query.eq('product_type', productType);
  if (status) {
    query = query.eq('status', status);
  } else {
    query = query.neq('status', 'archived');
  }

  query = query.order(sortBy, { ascending: sortAsc });
  const from = (page - 1) * pageSize;
  query = query.range(from, from + pageSize - 1);

  const { data, count, error } = await query;
  if (error) throw error;
  return { items: data || [], total: count || 0 };
}

export async function fetchProductById(id) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('products')
    .select(
      `
      *,
      category:categories!products_category_id_fkey(id, name),
      subcategory:categories!products_subcategory_id_fkey(id, name),
      product_images(id, storage_path, image_url, alt_text, is_primary, display_order),
      product_collections(collection_id)
      `
    )
    .eq('id', id)
    .single();
  if (error) throw error;
  if (data?.product_images) {
    data.product_images.sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
  }
  return data;
}

export async function saveProduct(id, payload, collectionIds = []) {
  const sb = assertSupabaseConfigured();
  const name = payload.name.trim();
  const sellingPrice = Number(payload.selling_price || 0);
  const mrpPrice = payload.mrp_price === '' || payload.mrp_price === null ? null : Number(payload.mrp_price);

  if (mrpPrice !== null && mrpPrice < sellingPrice) {
    throw new Error('Reference / MRP price cannot be lower than the selling price.');
  }

  const row = {
    name,
    slug: slugify(payload.slug || name),
    sku: payload.sku?.trim() || null,
    short_description: payload.short_description?.trim() || null,
    description: payload.description?.trim() || null,
    category_id: payload.category_id,
    subcategory_id: payload.subcategory_id || null,
    product_type: payload.product_type || 'made_to_order',
    status: payload.status || 'draft',
    selling_price: sellingPrice,
    mrp_price: mrpPrice,
    is_available: payload.is_available !== false,
    track_stock: Boolean(payload.track_stock),
    low_stock_threshold:
      payload.low_stock_threshold === '' || payload.low_stock_threshold === null
        ? null
        : Number(payload.low_stock_threshold),
    preparation_lead_time_hours: Number(payload.preparation_lead_time_hours ?? 24),
    ingredients: payload.ingredients?.trim() || null,
    allergens: payload.allergens?.trim() || null,
    dietary_tags: Array.isArray(payload.dietary_tags) ? payload.dietary_tags : [],
    occasion_tags: Array.isArray(payload.occasion_tags) ? payload.occasion_tags : [],
    is_featured: Boolean(payload.is_featured),
    is_bestseller: Boolean(payload.is_bestseller),
    is_seasonal: Boolean(payload.is_seasonal),
    archived_at: payload.status === 'archived' ? new Date().toISOString() : null,
  };

  let saved;
  if (id) {
    const { data, error } = await sb.from('products').update(row).eq('id', id).select().single();
    if (error) throw error;
    saved = data;
    await logAdminActivity('PRODUCT_UPDATED', 'products', id, { name: saved.name, selling_price: saved.selling_price, status: saved.status });
  } else {
    const { data, error } = await sb.from('products').insert(row).select().single();
    if (error) throw error;
    saved = data;
    await logAdminActivity('PRODUCT_CREATED', 'products', saved.id, { name: saved.name, selling_price: saved.selling_price });
  }

  // Sync collection memberships without duplicating product rows
  await sb.from('product_collections').delete().eq('product_id', saved.id);
  if (collectionIds.length > 0) {
    const links = collectionIds.map((cid, idx) => ({
      product_id: saved.id,
      collection_id: cid,
      display_order: idx,
    }));
    const { error: colErr } = await sb.from('product_collections').insert(links);
    if (colErr) throw colErr;
  }

  return saved;
}

export async function archiveProduct(id) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('products')
    .update({ status: 'archived', is_available: false, archived_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  await logAdminActivity('PRODUCT_ARCHIVED', 'products', id, { name: data.name });
  return data;
}

export async function deleteProduct(id) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('products').delete().eq('id', id);
  if (error) throw error;
  await logAdminActivity('PRODUCT_DELETED', 'products', id, {});
}

export async function uploadProductImage(productId, file, { altText = '', isPrimary = false, displayOrder = 0 } = {}) {
  const sb = assertSupabaseConfigured();
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
  const path = `products/${productId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadErr } = await sb.storage
    .from('product-media')
    .upload(path, file, { contentType: file.type, upsert: false });
  if (uploadErr) throw uploadErr;

  const { data: urlData } = sb.storage.from('product-media').getPublicUrl(path);

  if (isPrimary) {
    await sb.from('product_images').update({ is_primary: false }).eq('product_id', productId);
  }

  const { data, error } = await sb
    .from('product_images')
    .insert({
      product_id: productId,
      storage_path: path,
      image_url: urlData.publicUrl,
      alt_text: altText.trim(),
      is_primary: isPrimary,
      display_order: displayOrder,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function setPrimaryProductImage(productId, imageId) {
  const sb = assertSupabaseConfigured();
  await sb.from('product_images').update({ is_primary: false }).eq('product_id', productId);
  const { error } = await sb.from('product_images').update({ is_primary: true }).eq('id', imageId);
  if (error) throw error;
}

export async function updateProductImageMeta(imageId, { altText, displayOrder }) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb
    .from('product_images')
    .update({ alt_text: altText, display_order: displayOrder })
    .eq('id', imageId);
  if (error) throw error;
}

export async function deleteProductImage(image) {
  const sb = assertSupabaseConfigured();
  if (image.storage_path) {
    await sb.storage.from('product-media').remove([image.storage_path]);
  }
  const { error } = await sb.from('product_images').delete().eq('id', image.id);
  if (error) throw error;
}
