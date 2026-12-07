import React, { useCallback, useEffect, useState } from 'react';
import { Activity, Shield } from 'lucide-react';
import { fetchActivityLogs } from '../../services/activityService';
import { formatDateTime } from '../../lib/formatters';
import {
  Badge,
  Card,
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  PageHeader,
  Pagination,
  SearchFilterBar,
} from '../../components/common/UI';
import { SelectInput } from '../../components/forms/FormControls';

export function ActivityLogsPage() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [entityType, setEntityType] = useState('');
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchActivityLogs({ search, entityType, page, pageSize: 25 });
      setLogs(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(err.message || 'Unable to load activity logs.');
    } finally {
      setLoading(false);
    }
  }, [search, entityType, page]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Immutable Audit Trail"
        title="Activity Logs"
        description="Read-only record of administrative actions across products, inventory, pricing, orders, staff roles, and settings."
      />

      <div className="flex items-center gap-2 rounded-xl border border-brand-border bg-brand-warm-white px-4 py-3 text-xs text-brand-muted">
        <Shield className="h-4 w-4 shrink-0 text-brand-deep-rose" />
        <span>
          Audit records are append-only in PostgreSQL RLS—they cannot be modified or deleted from the admin panel.
        </span>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search action, actor email, or entity..."
      >
        <SelectInput
          value={entityType}
          onChange={(e) => {
            setEntityType(e.target.value);
            setPage(1);
          }}
          className="sm:w-52"
        >
          <option value="">All Entities</option>
          <option value="products">Products</option>
          <option value="categories">Categories</option>
          <option value="product_inventory">Inventory</option>
          <option value="orders">Orders</option>
          <option value="user_roles">Staff Roles</option>
          <option value="role_permissions">Role Permissions</option>
          <option value="tax_configurations">Taxes</option>
          <option value="business_settings">Business Settings</option>
        </SelectInput>
      </SearchFilterBar>

      <ErrorBanner error={error} onRetry={load} />

      <Card padding="p-0 overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Loading audit trail..." />
        ) : logs.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No Activity Logs Yet"
            description="Administrative actions will be recorded here automatically."
          />
        ) : (
          <div className="p-4 sm:p-5">
            <div className="divide-y divide-brand-border">
              {logs.map((log) => (
                <div key={log.id} className="flex flex-col gap-2 py-3 text-xs sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="blush">{log.action}</Badge>
                      <Badge tone="neutral">{log.entity_type}</Badge>
                      <span className="font-medium text-brand-ink">
                        {log.actor_email || 'System'}
                      </span>
                      {log.actor_role && (
                        <span className="text-brand-muted">({log.actor_role})</span>
                      )}
                    </div>
                    {log.changes && Object.keys(log.changes).length > 0 && (
                      <pre className="mt-1.5 overflow-x-auto rounded bg-brand-ivory/80 p-2 text-[11px] text-brand-cocoa">
                        {JSON.stringify(log.changes)}
                      </pre>
                    )}
                  </div>
                  <span className="shrink-0 text-[11px] text-brand-muted">
                    {formatDateTime(log.created_at)}
                  </span>
                </div>
              ))}
            </div>
            <Pagination page={page} pageSize={25} total={total} onPageChange={setPage} />
          </div>
        )}
      </Card>
    </div>
  );
}
