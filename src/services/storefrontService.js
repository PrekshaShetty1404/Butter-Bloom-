import { assertSupabaseConfigured } from '../lib/supabaseClient';

export async function fetchStorefrontBootstrap() {
  const sb = assertSupabaseConfigured();
  const [brandRes, catRes, colRes, contentRes, promoRes, configRes, reviewsRes] = await Promise.all([
    sb.from('brand_settings').select('*').eq('singleton_key', 'butter_and_bloom').maybeSingle(),
    sb
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true })
      .order('name', { ascending: true }),
    sb
      .from('collections')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true }),
    sb
      .from('website_content')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true }),
    sb
      .from('promotions')
      .select('*, coupon:coupons(code, description)')
      .eq('is_active', true)
      .order('display_order', { ascending: true }),
    sb.rpc('get_public_store_config'),
    sb
      .from('reviews')
      .select('id, product_id, reviewer_name, rating, title, comment, is_verified_purchase, created_at, product:products(name, slug)')
      .eq('is_approved', true)
      .order('created_at', { ascending: false })
      .limit(6),
  ]);

  return {
    brand: brandRes.data || { brand_name: 'Butter & Bloom', tagline: 'Bakery • Patisserie • Desserts' },
    categories: catRes.data || [],
    collections: colRes.data || [],
    contentBlocks: contentRes.data || [],
    promotions: promoRes.data || [],
    storeConfig: configRes.error ? null : configRes.data,
    testimonials: reviewsRes.error ? [] : reviewsRes.data || [],
    upgradeMissing: Boolean(configRes.error),
  };
}

export async function fetchPublicProducts({
  search = '',
  categorySlug = '',
  subcategorySlug = '',
  collectionSlug = '',
  productType = '',
  dietaryTag = '',
  occasionTag = '',
  minPrice = '',
  maxPrice = '',
  onlyAvailable = false,
  onlyFeatured = false,
  onlyBestseller = false,
  sortBy = 'recommended',
  page = 1,
  pageSize = 12,
} = {}) {
  const sb = assertSupabaseConfigured();

  let query = sb
    .from('products')
    .select(
      `
      *,
      category:categories!products_category_id_fkey(id, name, slug),
      subcategory:categories!products_subcategory_id_fkey(id, name, slug),
      product_images(id, image_url, alt_text, is_primary, display_order),
      product_collections(collection:collections(id, slug, name))
      `,
      { count: 'exact' }
    )
    .eq('status', 'active');

  if (search.trim()) {
    const q = search.trim();
    query = query.or(`name.ilike.%${q}%,short_description.ilike.%${q}%,description.ilike.%${q}%`);
  }
  if (productType) query = query.eq('product_type', productType);
  if (onlyAvailable) query = query.eq('is_available', true);
  if (onlyFeatured) query = query.eq('is_featured', true);
  if (onlyBestseller) query = query.eq('is_bestseller', true);
  if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
    query = query.gte('selling_price', Number(minPrice));
  }
  if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
    query = query.lte('selling_price', Number(maxPrice));
  }
  if (dietaryTag) query = query.contains('dietary_tags', [dietaryTag]);
  if (occasionTag) query = query.contains('occasion_tags', [occasionTag]);

  if (sortBy === 'price_asc') {
    query = query.order('selling_price', { ascending: true });
  } else if (sortBy === 'price_desc') {
    query = query.order('selling_price', { ascending: false });
  } else if (sortBy === 'newest') {
    query = query.order('created_at', { ascending: false });
  } else if (sortBy === 'bestselling') {
    query = query.order('is_bestseller', { ascending: false }).order('created_at', { ascending: false });
  } else {
    query = query.order('is_featured', { ascending: false }).order('created_at', { ascending: false });
  }

  const { data, error } = await query;
  if (error) throw error;

  let items = data || [];
  if (categorySlug) {
    items = items.filter(
      (p) => p.category?.slug === categorySlug || p.subcategory?.slug === categorySlug
    );
  }
  if (subcategorySlug) {
    items = items.filter((p) => p.subcategory?.slug === subcategorySlug);
  }
  if (collectionSlug) {
    items = items.filter((p) =>
      (p.product_collections || []).some((pc) => pc.collection?.slug === collectionSlug)
    );
  }

  const total = items.length;
  const start = (page - 1) * pageSize;
  const paginated = items.slice(start, start + pageSize).map((p) => ({
    ...p,
    product_images: (p.product_images || []).sort(
      (a, b) => (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0) || (a.display_order ?? 0) - (b.display_order ?? 0)
    ),
  }));

  return { items: paginated, total };
}

export async function fetchPublicProductBySlug(slug) {
  const sb = assertSupabaseConfigured();
  const { data: product, error } = await sb
    .from('products')
    .select(
      `
      *,
      category:categories!products_category_id_fkey(id, name, slug),
      subcategory:categories!products_subcategory_id_fkey(id, name, slug),
      product_images(id, image_url, alt_text, is_primary, display_order),
      product_variants(*),
      product_option_assignments(
        id, is_required, display_order,
        option:product_options(
          id, name, code, option_category, input_type, description,
          values:product_option_values(*)
        )
      )
      `
    )
    .eq('slug', slug)
    .eq('status', 'active')
    .single();

  if (error) throw error;

  product.product_images = (product.product_images || []).sort(
    (a, b) => (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0) || (a.display_order ?? 0) - (b.display_order ?? 0)
  );
  product.product_variants = (product.product_variants || []).filter((v) => v.is_available);
  product.product_option_assignments = (product.product_option_assignments || [])
    .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
    .map((a) => ({
      ...a,
      option: a.option
        ? {
            ...a.option,
            values: (a.option.values || [])
              .filter((v) => v.is_active)
              .sort((x, y) => (x.display_order ?? 0) - (y.display_order ?? 0)),
          }
        : null,
    }));

  const [relatedRes, reviewsRes] = await Promise.all([
    sb
      .from('products')
      .select('id, name, slug, short_description, selling_price, mrp_price, product_type, is_available, product_images(image_url, is_primary)')
      .eq('status', 'active')
      .eq('category_id', product.category_id)
      .neq('id', product.id)
      .limit(4),
    sb
      .from('reviews')
      .select('*')
      .eq('product_id', product.id)
      .eq('is_approved', true)
      .order('created_at', { ascending: false }),
  ]);

  return {
    product,
    related: relatedRes.data || [],
    reviews: reviewsRes.error ? [] : reviewsRes.data || [],
  };
}

export async function fetchAllActiveCustomizationOptions() {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('product_options')
    .select('*, values:product_option_values(*)')
    .eq('is_active', true)
    .order('display_order', { ascending: true });
  if (error) throw error;
  return (data || []).map((opt) => ({
    ...opt,
    values: (opt.values || [])
      .filter((v) => v.is_active)
      .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)),
  }));
}

export async function submitProductReview({ productId, rating, title, comment }) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb.rpc('submit_product_review', {
    p_product_id: productId,
    p_rating: Number(rating),
    p_title: title || null,
    p_comment: comment,
  });
  if (error) throw error;
  return data;
}

export async function subscribeNewsletter(email) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb
    .from('newsletter_subscribers')
    .insert({ email: email.trim().toLowerCase(), consent_given: true });
  if (error) {
    if (error.code === '23505') {
      throw new Error('This email is already subscribed to Butter & Bloom updates.');
    }
    throw error;
  }
}

export async function fetchFulfilmentOptions() {
  const sb = assertSupabaseConfigured();
  const [areasRes, pickupRes, slotsRes, holidaysRes, configRes] = await Promise.all([
    sb.from('delivery_areas').select('*').eq('is_active', true).order('display_order', { ascending: true }),
    sb.from('pickup_locations').select('*').eq('is_active', true).order('is_default', { ascending: false }),
    sb.from('time_slots').select('*').eq('is_active', true).order('display_order', { ascending: true }),
    sb.from('holidays_and_unavailable_dates').select('*').order('unavailable_date', { ascending: true }),
    sb.rpc('get_public_store_config'),
  ]);
  return {
    deliveryAreas: areasRes.data || [],
    pickupLocations: pickupRes.data || [],
    timeSlots: slotsRes.data || [],
    holidays: holidaysRes.data || [],
    storeConfig: configRes.error ? null : configRes.data,
  };
}

export async function checkDateAvailability(dateStr) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb.rpc('get_date_availability', { p_date: dateStr });
  if (error) throw error;
  return data;
}

export async function previewCartPricing({ items, fulfilmentType = 'delivery', deliveryAreaId = '', couponCode = '' }) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb.rpc('preview_cart_pricing', {
    p_payload: {
      items: items.map((i) => ({
        product_id: i.product_id,
        variant_id: i.variant_id || null,
        option_value_ids: i.option_value_ids || [],
        quantity: i.quantity,
      })),
      fulfilment_type: fulfilmentType,
      delivery_area_id: deliveryAreaId || null,
      coupon_code: couponCode || null,
    },
  });
  if (error) throw error;
  return data;
}

export async function validateCouponServer(code, subtotal) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb.rpc('validate_coupon_code', {
    p_code: code,
    p_subtotal: Number(subtotal || 0),
  });
  if (error) throw error;
  return data;
}

export async function placeCustomerOrder(payload) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb.rpc('place_customer_order', { p_payload: payload });
  if (error) throw error;
  return data;
}

export async function uploadCustomReferenceImage(userId, file) {
  const sb = assertSupabaseConfigured();
  if (!userId) {
    throw new Error('Please sign in to upload custom cake reference images securely.');
  }
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb.storage
    .from('custom-cake-references')
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  return path;
}

export async function submitCustomCakeRequest(payload) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb.rpc('submit_custom_cake_request', { p_payload: payload });
  if (error) throw error;
  return data;
}

export async function trackOrderByNumberAndPhone(orderNumber, phone) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb.rpc('track_order_by_number_and_phone', {
    p_order_number: orderNumber,
    p_phone: phone,
  });
  if (error) throw error;
  return data;
}

export async function requestOrderCancellation(orderNumber, phone, reason) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb.rpc('request_order_cancellation', {
    p_order_number: orderNumber,
    p_phone: phone,
    p_reason: reason,
  });
  if (error) throw error;
  return data;
}
