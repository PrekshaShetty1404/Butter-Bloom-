import { assertSupabaseConfigured } from '../lib/supabaseClient';

export async function ensureCustomerRecord(user, profile) {
  const sb = assertSupabaseConfigured();
  const { data: existing } = await sb
    .from('customers')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  if (existing) return existing;

  const { data, error } = await sb
    .from('customers')
    .insert({
      user_id: user.id,
      full_name: profile?.full_name || user.email?.split('@')[0] || 'Customer',
      email: user.email,
      phone: profile?.phone || null,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function fetchMyAddresses(user, profile) {
  const sb = assertSupabaseConfigured();
  const cust = await ensureCustomerRecord(user, profile);
  const { data, error } = await sb
    .from('customer_addresses')
    .select('*')
    .eq('customer_id', cust.id)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return { customerId: cust.id, addresses: data || [] };
}

export async function saveMyAddress(customerId, addressId, payload) {
  const sb = assertSupabaseConfigured();
  if (payload.is_default) {
    await sb.from('customer_addresses').update({ is_default: false }).eq('customer_id', customerId);
  }
  const row = {
    customer_id: customerId,
    label: payload.label?.trim() || 'Home',
    recipient_name: payload.recipient_name.trim(),
    recipient_phone: payload.recipient_phone.trim(),
    address_line_1: payload.address_line_1.trim(),
    address_line_2: payload.address_line_2?.trim() || null,
    landmark: payload.landmark?.trim() || null,
    locality: payload.locality?.trim() || null,
    city: payload.city?.trim() || 'Udupi',
    state: payload.state?.trim() || 'Karnataka',
    pincode: payload.pincode?.trim() || null,
    is_default: Boolean(payload.is_default),
  };

  if (addressId) {
    const { data, error } = await sb
      .from('customer_addresses')
      .update(row)
      .eq('id', addressId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const { data, error } = await sb.from('customer_addresses').insert(row).select().single();
  if (error) throw error;
  return data;
}

export async function deleteMyAddress(addressId) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb.from('customer_addresses').delete().eq('id', addressId);
  if (error) throw error;
}

export async function fetchMyOrders(userId) {
  const sb = assertSupabaseConfigured();
  const { data: cust } = await sb
    .from('customers')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();
  if (!cust) return [];

  const { data, error } = await sb
    .from('orders')
    .select('*, order_items(*), order_status_history(*)')
    .eq('customer_id', cust.id)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function fetchMyQuotations(userId) {
  const sb = assertSupabaseConfigured();
  const { data: cust } = await sb
    .from('customers')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();
  if (!cust) return [];

  const [reqRes, quoteRes] = await Promise.all([
    sb
      .from('custom_cake_requests')
      .select('*')
      .eq('customer_id', cust.id)
      .order('created_at', { ascending: false }),
    sb
      .from('quotations')
      .select('*, quotation_items(*)')
      .eq('customer_id', cust.id)
      .order('created_at', { ascending: false }),
  ]);

  return {
    requests: reqRes.data || [],
    quotations: quoteRes.data || [],
  };
}

export async function respondToQuotation(quotationId, decision) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb.rpc('respond_to_quotation', {
    p_quotation_id: quotationId,
    p_decision: decision,
  });
  if (error) throw error;
  return data;
}

export async function fetchMyReviews(userId) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('reviews')
    .select('*, product:products(id, name, slug)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) return [];
  return data || [];
}
