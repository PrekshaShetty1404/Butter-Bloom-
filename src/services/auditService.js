import { assertSupabaseConfigured } from '../lib/supabaseClient';

export async function logAdminActivity(action, entityType, entityId = null, changes = {}) {
  try {
    const sb = assertSupabaseConfigured();
    const { error } = await sb.rpc('record_activity_log', {
      p_action: action,
      p_entity_type: entityType,
      p_entity_id: entityId,
      p_changes: changes,
    });
    if (error) {
      console.warn('Activity log RPC warning:', error.message);
    }
  } catch (err) {
    console.warn('Activity log skipped:', err.message);
  }
}
