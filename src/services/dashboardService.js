import { assertSupabaseConfigured } from '../lib/supabaseClient';

export async function fetchDashboardSummary({ startDate = null, endDate = null } = {}) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb.rpc('get_admin_dashboard_summary', {
    p_start_date: startDate || null,
    p_end_date: endDate || null,
  });
  if (error) throw error;
  return data;
}

export async function fetchDashboardReports({
  startDate = null,
  endDate = null,
  granularity = 'day',
} = {}) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb.rpc('get_admin_dashboard_reports', {
    p_start_date: startDate || null,
    p_end_date: endDate || null,
    p_granularity: granularity,
  });
  if (error) throw error;
  return data;
}

export async function fetchDashboardExtraCounts() {
  const sb = assertSupabaseConfigured();
  const [catRes, custRes, recentOrdersRes] = await Promise.all([
    sb.from('categories').select('id', { count: 'exact', head: true }),
    sb.from('customers').select('id', { count: 'exact', head: true }),
    sb
      .from('orders')
      .select('id, order_number, customer_name, grand_total, order_status, payment_status, created_at')
      .order('created_at', { ascending: false })
      .limit(6),
  ]);

  if (catRes.error) throw catRes.error;
  if (custRes.error) throw custRes.error;
  if (recentOrdersRes.error) throw recentOrdersRes.error;

  return {
    totalCategories: catRes.count ?? 0,
    totalCustomers: custRes.count ?? 0,
    recentOrders: recentOrdersRes.data || [],
  };
}
