import React, { useCallback, useEffect, useState } from 'react';
import { Eye, Users } from 'lucide-react';
import {
  fetchCustomerDetails,
  fetchCustomers,
  updateCustomerStatus,
} from '../../services/customerService';
import { formatCurrency, formatDate, titleCaseEnum } from '../../lib/formatters';
import { useToast } from '../../context/ToastContext';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  Modal,
  PageHeader,
  Pagination,
  SearchFilterBar,
} from '../../components/common/UI';
import { FormField, SelectInput, TextArea } from '../../components/forms/FormControls';
import { DataTable } from '../../components/tables/DataTable';

export function CustomersPage() {
  const toast = useToast();
  const [customers, setCustomers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState(null);
  const [details, setDetails] = useState({ addresses: [], orders: [] });
  const [detailLoading, setDetailLoading] = useState(false);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchCustomers({ search, status, page, pageSize: 15 });
      setCustomers(res.items);
      setTotal(res.total);
    } catch (err) {
      setError(err.message || 'Unable to load customers.');
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    load();
  }, [load]);

  const openCustomer = async (cust) => {
    setSelected(cust);
    setNotes(cust.notes || '');
    setDetailLoading(true);
    try {
      const d = await fetchCustomerDetails(cust.id);
      setDetails(d);
    } catch (err) {
      toast.error(err.message || 'Unable to load customer records.');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStatusSave = async (newStatus) => {
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await updateCustomerStatus(selected.id, newStatus, notes);
      setSelected(updated);
      toast.success('Customer record updated.');
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to update customer.');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'full_name',
      label: 'Customer',
      render: (r) => (
        <div>
          <p className="font-semibold text-brand-ink">{r.full_name}</p>
          <p className="text-xs text-brand-muted">{r.email || 'No email'}</p>
        </div>
      ),
    },
    { key: 'phone', label: 'Phone', render: (r) => r.phone || '—' },
    {
      key: 'account_status',
      label: 'Status',
      render: (r) => (
        <Badge tone={r.account_status === 'active' ? 'success' : 'error'}>
          {titleCaseEnum(r.account_status)}
        </Badge>
      ),
    },
    {
      key: 'created_at',
      label: 'Joined',
      render: (r) => <span className="text-xs text-brand-muted">{formatDate(r.created_at)}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <Button variant="secondary" size="sm" onClick={() => openCustomer(r)}>
          <Eye className="h-3.5 w-3.5" />
          Profile
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Customer Directory"
        title="Customers"
        description="View verified customer profiles, delivery addresses, and historical orders. Restricted to authorized administrators."
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search customer name, email, or phone..."
      >
        <SelectInput
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="sm:w-44"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="blocked">Blocked</option>
        </SelectInput>
      </SearchFilterBar>

      <ErrorBanner error={error} onRetry={load} />

      <Card padding="p-0 overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Loading customers..." />
        ) : (
          <div className="p-4 sm:p-5">
            <DataTable
              columns={columns}
              rows={customers}
              emptyState={
                <EmptyState
                  icon={Users}
                  title="No Customers Registered Yet"
                  description="Customer profiles will populate automatically when customers register or place orders in Phase 3."
                />
              }
            />
            <Pagination page={page} pageSize={15} total={total} onPageChange={setPage} />
          </div>
        )}
      </Card>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.full_name || 'Customer Profile'}
        subtitle={selected ? `${selected.email || ''} · ${selected.phone || ''}` : ''}
      >
        {detailLoading ? (
          <LoadingSpinner label="Loading customer history..." />
        ) : (
          selected && (
            <div className="space-y-5 text-sm">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Account Status">
                  <SelectInput
                    disabled={saving}
                    value={selected.account_status}
                    onChange={(e) => handleStatusSave(e.target.value)}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="blocked">Blocked</option>
                  </SelectInput>
                </FormField>
                <FormField label="Admin Notes">
                  <TextArea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
                </FormField>
              </div>
              <Button
                size="sm"
                variant="secondary"
                loading={saving}
                onClick={() => handleStatusSave(selected.account_status)}
              >
                Save Notes
              </Button>

              <div>
                <h3 className="mb-2 text-xs font-bold uppercase text-brand-cocoa">Saved Addresses</h3>
                {details.addresses.length === 0 ? (
                  <p className="text-xs text-brand-muted">No saved addresses.</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {details.addresses.map((a) => (
                      <div key={a.id} className="rounded-xl border border-brand-border bg-white p-3">
                        <p className="font-semibold">
                          {a.label} {a.is_default && <Badge tone="blush">Default</Badge>}
                        </p>
                        <p className="mt-0.5 text-brand-muted">
                          {a.address_line_1}, {a.locality || ''} {a.city} {a.pincode || ''}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="mb-2 text-xs font-bold uppercase text-brand-cocoa">Order History</h3>
                {details.orders.length === 0 ? (
                  <p className="text-xs text-brand-muted">No orders yet.</p>
                ) : (
                  <div className="divide-y divide-brand-border rounded-xl border border-brand-border bg-white text-xs">
                    {details.orders.map((o) => (
                      <div key={o.id} className="flex justify-between p-3">
                        <div>
                          <span className="font-semibold text-brand-cocoa">{o.order_number}</span>
                          <span className="ml-2 text-brand-muted">{formatDate(o.created_at)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge tone="neutral">{titleCaseEnum(o.order_status)}</Badge>
                          <span className="font-semibold">{formatCurrency(o.grand_total)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </Modal>
    </div>
  );
}
