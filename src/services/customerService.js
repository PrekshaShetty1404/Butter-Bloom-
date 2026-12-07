import { assertSupabaseConfigured } from '../lib/supabaseClient';
import { logAdminActivity } from './auditService';

export async function fetchCustomers({ search = '', status = '', page = 1, pageSize = 15 } = {}) {
  const sb = assertSupabaseConfigured();
  let query = sb.from('customers').select('*', { count: 'exact' });
  if (search.trim()) {
    const q = search.trim();
    query = query.or(`full_name.ilike.%${q}%,email.ilike.%${q}%,phone.ilike.%${q}%`);
  }
  if (status) query = query.eq('account_status', status);

  const from = (page - 1) * pageSize;
  const { data, count, error } = await query
    .order('created_at', { ascending: false })
    .range(from, from + pageSize - 1);
  if (error) throw error;
  return { items: data || [], total: count || 0 };
}

export async function fetchCustomerDetails(customerId) {
  const sb = assertSupabaseConfigured();
  const [addrRes, ordRes] = await Promise.all([
    sb.from('customer_addresses').select('*').eq('customer_id', customerId).order('is_default', { ascending: false }),
    sb
      .from('orders')
      .select('id, order_number, grand_total, order_status, payment_status, created_at')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false }),
  ]);
  if (addrRes.error) throw addrRes.error;
  if (ordRes.error) throw ordRes.error;
  return { addresses: addrRes.data || [], orders: ordRes.data || [] };
}

export async function updateCustomerStatus(customerId, accountStatus, notes = '') {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('customers')
    .update({ account_status: accountStatus, notes })
    .eq('id', customerId)
    .select()
    .single();
  if (error) throw error;
  await logAdminActivity('CUSTOMER_UPDATED', 'customers', customerId, { account_status: accountStatus });
  return data;
}
