import { assertSupabaseConfigured } from '../lib/supabaseClient';

export async function fetchInventoryOverview() {
  const sb = assertSupabaseConfigured();
  const [productsRes, inventoryRes] = await Promise.all([
    sb
      .from('products')
      .select('id, name, sku, product_type, status, is_available, track_stock, low_stock_threshold')
      .neq('status', 'archived')
      .order('name', { ascending: true }),
    sb
      .from('product_inventory')
      .select('*, variant:product_variants(id, variant_label, sku)')
      .order('updated_at', { ascending: false }),
  ]);

  if (productsRes.error) throw productsRes.error;
  if (inventoryRes.error) throw inventoryRes.error;

  const invByProduct = new Map();
  for (const row of inventoryRes.data || []) {
    if (!row.variant_id) invByProduct.set(row.product_id, row);
  }

  return (productsRes.data || []).map((p) => {
    const inv = invByProduct.get(p.id);
    return {
      product: p,
      inventory: inv || null,
      quantity_on_hand: inv?.quantity_on_hand ?? 0,
      reserved_quantity: inv?.reserved_quantity ?? 0,
      is_tracking_enabled: inv ? inv.is_tracking_enabled : p.track_stock,
      low_stock_threshold: inv?.low_stock_threshold ?? p.low_stock_threshold,
    };
  });
}

export async function adjustProductStock({
  productId,
  variantId = null,
  movementType,
  quantityChange,
  reason,
  isTrackingEnabled = null,
  lowStockThreshold = null,
}) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb.rpc('adjust_product_stock', {
    p_product_id: productId,
    p_variant_id: variantId,
    p_movement_type: movementType,
    p_quantity_change: Number(quantityChange),
    p_reason: reason,
    p_is_tracking_enabled: isTrackingEnabled,
    p_low_stock_threshold:
      lowStockThreshold === '' || lowStockThreshold === null ? null : Number(lowStockThreshold),
  });
  if (error) throw error;
  return data;
}

export async function fetchStockMovements(limit = 50) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('stock_movements')
    .select('*, product:products(id, name, sku), actor:user_profiles(full_name, email)')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}
