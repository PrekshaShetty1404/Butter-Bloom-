import { assertSupabaseConfigured } from '../lib/supabaseClient';

export async function fetchActivityLogs({
  search = '',
  entityType = '',
  page = 1,
  pageSize = 25,
} = {}) {
  const sb = assertSupabaseConfigured();
  let query = sb.from('activity_logs').select('*', { count: 'exact' });
  if (search.trim()) {
    const q = search.trim();
    query = query.or(`action.ilike.%${q}%,actor_email.ilike.%${q}%,entity_type.ilike.%${q}%`);
  }
  if (entityType) query = query.eq('entity_type', entityType);

  const from = (page - 1) * pageSize;
  const { data, count, error } = await query
    .order('created_at', { ascending: false })
    .range(from, from + pageSize - 1);
  if (error) throw error;
  return { items: data || [], total: count || 0 };
}
