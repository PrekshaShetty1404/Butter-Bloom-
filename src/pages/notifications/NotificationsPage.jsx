import React, { useCallback, useEffect, useState } from 'react';
import { Bell, CheckCheck, Info } from 'lucide-react';
import {
  fetchNotificationsData,
  markAllNotificationsRead,
  markNotificationRead,
  updateNotificationSetting,
} from '../../services/notificationService';
import { formatDateTime, titleCaseEnum } from '../../lib/formatters';
import { useToast } from '../../context/ToastContext';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  PageHeader,
} from '../../components/common/UI';

export function NotificationsPage() {
  const toast = useToast();
  const [tab, setTab] = useState('inbox');
  const [notifications, setNotifications] = useState([]);
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchNotificationsData();
      setNotifications(res.notifications);
      setSettings(res.settings);
    } catch (err) {
      setError(err.message || 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleChannel = async (setting, field) => {
    try {
      await updateNotificationSetting(setting.id, {
        ...setting,
        [field]: !setting[field],
      });
      toast.success('Notification preference updated.');
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to update preference.');
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Alerts & Preferences"
        title="Notifications"
        description="Monitor in-app administrative alerts and configure event channel preferences."
        actions={
          tab === 'inbox' &&
          notifications.some((n) => !n.is_read) && (
            <Button
              variant="secondary"
              size="sm"
              onClick={async () => {
                await markAllNotificationsRead();
                toast.success('All notifications marked as read.');
                await load();
              }}
            >
              <CheckCheck className="h-4 w-4" />
              Mark All Read
            </Button>
          )
        }
      />

      <div className="flex items-start gap-3 rounded-xl border border-brand-border bg-brand-warm-white p-4 text-xs text-brand-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-deep-rose" />
        <p>
          Automated Email and WhatsApp delivery providers are scheduled for Phase 5. In Phase 1, in-app admin notifications are stored directly in PostgreSQL.
        </p>
      </div>

      <div className="inline-flex rounded-xl border border-brand-border bg-brand-warm-white p-1">
        <button
          type="button"
          onClick={() => setTab('inbox')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === 'inbox' ? 'bg-pink-pale text-brand-deep-rose' : 'text-brand-muted'
          }`}
        >
          Admin Alerts ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('settings')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === 'settings' ? 'bg-pink-pale text-brand-deep-rose' : 'text-brand-muted'
          }`}
        >
          Channel Preferences
        </button>
      </div>

      <ErrorBanner error={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading notifications..." />
      ) : tab === 'inbox' ? (
        <Card padding="p-0 overflow-hidden">
          {notifications.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No Notifications Yet"
              description="Low-stock warnings, new orders, and custom cake requests will generate alerts here."
            />
          ) : (
            <div className="divide-y divide-brand-border">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center ${
                    !n.is_read ? 'bg-pink-pale/35' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-brand-ink">{n.title}</span>
                      <Badge tone={n.severity === 'warning' ? 'warning' : 'blush'}>
                        {titleCaseEnum(n.event_type)}
                      </Badge>
                      {!n.is_read && <Badge tone="error">Unread</Badge>}
                    </div>
                    <p className="mt-1 text-xs text-brand-muted">{n.message}</p>
                    <p className="mt-1 text-[11px] text-brand-muted/80">
                      {formatDateTime(n.created_at)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={async () => {
                      await markNotificationRead(n.id, !n.is_read);
                      await load();
                    }}
                  >
                    {n.is_read ? 'Mark Unread' : 'Mark Read'}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      ) : (
        <Card padding="p-0 overflow-hidden">
          <div className="overflow-x-auto p-4 sm:p-5">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-brand-border text-[11px] uppercase text-brand-muted">
                  <th className="py-2.5 pr-4">Event</th>
                  <th className="py-2.5 px-4 text-center">In-App Admin</th>
                  <th className="py-2.5 px-4 text-center">Email (Phase 5)</th>
                  <th className="py-2.5 px-4 text-center">WhatsApp (Phase 5)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/70">
                {settings.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-brand-ink">{s.event_label}</p>
                      <p className="text-[11px] text-brand-muted">{s.event_key}</p>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <input
                        type="checkbox"
                        checked={s.in_app_admin_enabled}
                        onChange={() => handleToggleChannel(s, 'in_app_admin_enabled')}
                        className="h-4 w-4 accent-[#A85F68]"
                      />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <input
                        type="checkbox"
                        checked={s.email_enabled}
                        onChange={() => handleToggleChannel(s, 'email_enabled')}
                        className="h-4 w-4 accent-[#A85F68]"
                      />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <input
                        type="checkbox"
                        checked={s.whatsapp_enabled}
                        onChange={() => handleToggleChannel(s, 'whatsapp_enabled')}
                        className="h-4 w-4 accent-[#A85F68]"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
