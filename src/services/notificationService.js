import { assertSupabaseConfigured } from '../lib/supabaseClient';
import { logAdminActivity } from './auditService';

export async function fetchNotificationsData() {
  const sb = assertSupabaseConfigured();
  const [alertsRes, settingsRes] = await Promise.all([
    sb.from('admin_notifications').select('*').order('created_at', { ascending: false }).limit(100),
    sb.from('notification_settings').select('*').order('event_label', { ascending: true }),
  ]);
  if (alertsRes.error) throw alertsRes.error;
  if (settingsRes.error) throw settingsRes.error;
  return {
    notifications: alertsRes.data || [],
    settings: settingsRes.data || [],
  };
}

export async function markNotificationRead(id, isRead = true) {
  const sb = assertSupabaseConfigured();
  const { error } = await sb
    .from('admin_notifications')
    .update({ is_read: isRead, read_at: isRead ? new Date().toISOString() : null })
    .eq('id', id);
  if (error) throw error;
}

export async function markAllNotificationsRead() {
  const sb = assertSupabaseConfigured();
  const { error } = await sb
    .from('admin_notifications')
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq('is_read', false);
  if (error) throw error;
}

export async function updateNotificationSetting(id, payload) {
  const sb = assertSupabaseConfigured();
  const { data, error } = await sb
    .from('notification_settings')
    .update({
      in_app_admin_enabled: Boolean(payload.in_app_admin_enabled),
      email_enabled: Boolean(payload.email_enabled),
      whatsapp_enabled: Boolean(payload.whatsapp_enabled),
      template_subject: payload.template_subject?.trim() || null,
      template_body: payload.template_body?.trim() || null,
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  await logAdminActivity('NOTIFICATION_SETTING_UPDATED', 'notification_settings', id, { event_key: data.event_key });
  return data;
}
