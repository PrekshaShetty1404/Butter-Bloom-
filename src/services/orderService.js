import { assertSupabaseConfigured } from '../lib/supabaseClient';
import { logAdminActivity } from './auditService';

export async function fetchOrders({
  search = '',
  orderStatus = '',
  paymentStatus = '',
  fulfilmentStatus = '',
  startDate = '',
  endDate = '',
  page = 1,
  pageSize = 15,
} = {}) {
  const sb = assertSupabaseConfigured();
  let query = sb
    .from('orders')
    .select(
      '*, delivery_area:delivery_areas(locality_name), pickup_location:pickup_locations(location_name)',
      { count: 'exact' }
    );

  if (search.trim()) {
    const q = search.trim();
    query = query.or(`order_number.ilike.%${q}%,customer_name.ilike.%${q}%,customer_phone.ilike.%${q}%`);
  }
  if (orderStatus) query = query.eq('order_status', orderStatus);
  if (paymentStatus) query = query.eq('payment_status', paymentStatus);
  if (fulfilmentStatus) query = query.eq('fulfilment_status', fulfilmentStatus);
  if (startDate) query = query.gte('created_at', `${startDate}T00:00:00`);
  if (endDate) query = query.lte('created_at', `${endDate}T23:59:59`);

  const from = (page - 1) * pageSize;
  const { data, count, error } = await query
    .order('created_at', { ascending: false })
    .range(from, from + pageSize - 1);

  if (error) throw error;
  return { items: data || [], total: count || 0 };
}

export async function fetchOrderDetail(orderId) {
  const sb = assertSupabaseConfigured();
  const [orderRes, itemsRes, historyRes, cancelRes] = await Promise.all([
    sb
      .from('orders')
      .select(
        '*, delivery_area:delivery_areas(locality_name, city), pickup_location:pickup_locations(location_name, address_line_1)'
      )
      .eq('id', orderId)
      .single(),
    sb.from('order_items').select('*').eq('order_id', orderId).order('created_at', { ascending: true }),
    sb
      .from('order_status_history')
      .select('*, actor:user_profiles(full_name, email)')
      .eq('order_id', orderId)
      .order('created_at', { ascending: false }),
    sb
      .from('order_cancellation_requests')
      .select('*')
      .eq('order_id', orderId)
      .order('created_at', { ascending: false }),
  ]);

  if (orderRes.error) throw orderRes.error;
  if (itemsRes.error) throw itemsRes.error;
  if (historyRes.error) throw historyRes.error;
  if (cancelRes.error) throw cancelRes.error;

  return {
    order: orderRes.data,
    items: itemsRes.data || [],
    history: historyRes.data || [],
    cancellations: cancelRes.data || [],
  };
}

export async function updateOrderStatus(orderId, statusDomain, newStatus, note = '') {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb.rpc('update_order_status_secure', {
    p_order_id: orderId,
    p_status_domain: statusDomain,
    p_new_status: newStatus,
    p_note: note?.trim() || null,
  });
  if (error) throw error;
  return data;
}

export async function updateOrderInternalNotes(orderId, internalNotes) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('orders')
    .update({ internal_notes: internalNotes })
    .eq('id', orderId)
    .select()
    .single();
  if (error) throw error;
  await logAdminActivity('ORDER_NOTES_UPDATED', 'orders', orderId, {});
  return data;
}

export async function resolveCancellationRequest(requestId, status, adminNote = '') {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('order_cancellation_requests')
    .update({
      status,
      admin_note: adminNote.trim() || null,
      resolved_at: new Date().toISOString(),
    })
    .eq('id', requestId)
    .select()
    .single();
  if (error) throw error;
  await logAdminActivity('CANCELLATION_REQUEST_RESOLVED', 'order_cancellation_requests', requestId, { status });
  return data;
}

export async function fetchCustomCakeRequests() {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('custom_cake_requests')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function getSignedReferenceImageUrls(paths = []) {
  if (!paths || paths.length === 0) return [];
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb.storage
    .from('custom-cake-references')
    .createSignedUrls(paths, 300);
  if (error) throw error;
  return data || [];
}
