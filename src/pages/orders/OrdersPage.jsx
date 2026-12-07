import React, { useCallback, useEffect, useState } from 'react';
import { Eye, ShoppingCart, Sparkles } from 'lucide-react';
import {
  fetchCustomCakeRequests,
  fetchOrderDetail,
  fetchOrders,
  getSignedReferenceImageUrls,
  resolveCancellationRequest,
  updateOrderInternalNotes,
  updateOrderStatus,
} from '../../services/orderService';
import { formatCurrency, formatDate, formatDateTime, titleCaseEnum } from '../../lib/formatters';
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
import { FormField, SelectInput, TextArea, TextInput } from '../../components/forms/FormControls';
import { DataTable } from '../../components/tables/DataTable';

const ORDER_STATUSES = [
  'pending',
  'accepted',
  'rejected',
  'processing',
  'ready_for_pickup',
  'out_for_delivery',
  'completed',
  'cancelled',
];

const PAYMENT_STATUSES = [
  'unpaid',
  'pending',
  'paid',
  'partially_paid',
  'failed',
  'refund_pending',
  'partially_refunded',
  'refunded',
];

const FULFILMENT_STATUSES = [
  'unscheduled',
  'scheduled',
  'preparing',
  'packed',
  'ready_for_pickup',
  'dispatched',
  'delivered',
  'picked_up',
  'delivery_failed',
];

export function OrdersPage() {
  const toast = useToast();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [orderStatus, setOrderStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  const [detailModal, setDetailModal] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [signedUrls, setSignedUrls] = useState([]);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [ordRes, reqRes] = await Promise.all([
        fetchOrders({
          search,
          orderStatus,
          paymentStatus,
          startDate,
          endDate,
          page,
          pageSize: 15,
        }),
        fetchCustomCakeRequests(),
      ]);
      setOrders(ordRes.items);
      setTotal(ordRes.total);
      setRequests(reqRes);
    } catch (err) {
      setError(err.message || 'Unable to load orders.');
    } finally {
      setLoading(false);
    }
  }, [search, orderStatus, paymentStatus, startDate, endDate, page]);

  useEffect(() => {
    load();
  }, [load]);

  const openOrderDetail = async (orderId) => {
    setDetailLoading(true);
    setDetailModal({ order: { id: orderId } });
    try {
      const detail = await fetchOrderDetail(orderId);
      setDetailModal(detail);
      setInternalNotes(detail.order.internal_notes || '');
      setStatusNote('');
    } catch (err) {
      toast.error(err.message || 'Unable to load order details.');
      setDetailModal(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStatusChange = async (domain, newStatus) => {
    if (!detailModal?.order?.id) return;
    setUpdatingStatus(true);
    try {
      await updateOrderStatus(detailModal.order.id, domain, newStatus, statusNote);
      toast.success(`${titleCaseEnum(domain)} status updated to ${titleCaseEnum(newStatus)}.`);
      await openOrderDetail(detailModal.order.id);
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to update status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!detailModal?.order?.id) return;
    setUpdatingStatus(true);
    try {
      await updateOrderInternalNotes(detailModal.order.id, internalNotes);
      toast.success('Internal order notes saved.');
    } catch (err) {
      toast.error(err.message || 'Unable to save notes.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleViewRequestImages = async (paths) => {
    try {
      const urls = await getSignedReferenceImageUrls(paths);
      setSignedUrls(urls.map((u) => u.signedUrl).filter(Boolean));
    } catch (err) {
      toast.error(err.message || 'Unable to generate secure image links.');
    }
  };

  const columns = [
    {
      key: 'order_number',
      label: 'Order #',
      render: (r) => (
        <div>
          <p className="font-semibold text-brand-cocoa">{r.order_number}</p>
          <p className="text-xs text-brand-muted">{formatDateTime(r.created_at)}</p>
        </div>
      ),
    },
    {
      key: 'customer_name',
      label: 'Customer',
      render: (r) => (
        <div>
          <p className="font-medium text-brand-ink">{r.customer_name}</p>
          <p className="text-xs text-brand-muted">{r.customer_phone}</p>
        </div>
      ),
    },
    {
      key: 'fulfilment',
      label: 'Fulfilment',
      render: (r) => (
        <div className="text-xs">
          <p className="font-medium">{titleCaseEnum(r.fulfilment_type)}</p>
          <p className="text-brand-muted">
            {r.scheduled_date ? formatDate(r.scheduled_date) : 'Unscheduled'}
          </p>
        </div>
      ),
    },
    {
      key: 'statuses',
      label: 'Order / Payment / Fulfilment',
      render: (r) => (
        <div className="flex flex-wrap gap-1">
          <Badge tone="blush">{titleCaseEnum(r.order_status)}</Badge>
          <Badge tone={r.payment_status === 'paid' ? 'success' : 'warning'}>
            {titleCaseEnum(r.payment_status)}
          </Badge>
          <Badge tone="neutral">{titleCaseEnum(r.fulfilment_status)}</Badge>
        </div>
      ),
    },
    {
      key: 'grand_total',
      label: 'Total',
      render: (r) => <span className="font-semibold">{formatCurrency(r.grand_total)}</span>,
    },
    {
      key: 'actions',
      label: 'Details',
      render: (r) => (
        <Button variant="secondary" size="sm" onClick={() => openOrderDetail(r.id)}>
          <Eye className="h-3.5 w-3.5" />
          View
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Fulfilment & Requests"
        title="Orders & Custom Requests"
        description="Track customer orders with separate Order, Payment, and Fulfilment statuses, immutable snapshots, and audit history."
      />

      <div className="inline-flex rounded-xl border border-brand-border bg-brand-warm-white p-1">
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === 'orders' ? 'bg-pink-pale text-brand-deep-rose' : 'text-brand-muted'
          }`}
        >
          <ShoppingCart className="h-4 w-4" />
          Orders ({total})
        </button>
        <button
          type="button"
          onClick={() => setTab('custom_requests')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === 'custom_requests' ? 'bg-pink-pale text-brand-deep-rose' : 'text-brand-muted'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          Custom Cake Requests ({requests.length})
        </button>
      </div>

      <ErrorBanner error={error} onRetry={load} />

      {tab === 'orders' ? (
        <>
          <SearchFilterBar
            searchValue={search}
            onSearchChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            searchPlaceholder="Search order #, customer name, or phone..."
          >
            <SelectInput
              value={orderStatus}
              onChange={(e) => {
                setOrderStatus(e.target.value);
                setPage(1);
              }}
              className="sm:w-40"
            >
              <option value="">All Order Statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {titleCaseEnum(s)}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              value={paymentStatus}
              onChange={(e) => {
                setPaymentStatus(e.target.value);
                setPage(1);
              }}
              className="sm:w-40"
            >
              <option value="">All Payment Statuses</option>
              {PAYMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {titleCaseEnum(s)}
                </option>
              ))}
            </SelectInput>
            <TextInput
              type="date"
              aria-label="From date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="sm:w-36"
            />
            <TextInput
              type="date"
              aria-label="To date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="sm:w-36"
            />
          </SearchFilterBar>

          <Card padding="p-0 overflow-hidden">
            {loading ? (
              <LoadingSpinner label="Loading orders..." />
            ) : (
              <div className="p-4 sm:p-5">
                <DataTable
                  columns={columns}
                  rows={orders}
                  emptyState={
                    <EmptyState
                      icon={ShoppingCart}
                      title="No Orders Yet"
                      description="Real customer orders will appear here once the storefront ordering flow is launched."
                    />
                  }
                />
                <Pagination page={page} pageSize={15} total={total} onPageChange={setPage} />
              </div>
            )}
          </Card>
        </>
      ) : (
        <Card padding="p-0 overflow-hidden">
          {requests.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="No Custom Cake Requests Yet"
              description="Customer bespoke cake enquiries and reference images will appear here for review."
            />
          ) : (
            <div className="divide-y divide-brand-border">
              {requests.map((req) => (
                <div key={req.id} className="space-y-2 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-brand-cocoa">{req.request_number}</span>
                      <span className="ml-2 text-sm font-medium">{req.customer_name}</span>
                      <span className="ml-2 text-xs text-brand-muted">{req.customer_phone}</span>
                    </div>
                    <Badge tone="blush">{titleCaseEnum(req.status)}</Badge>
                  </div>
                  <p className="text-xs text-brand-muted">
                    Occasion: {req.occasion || '—'} · Preferred Date:{' '}
                    {req.preferred_date ? formatDate(req.preferred_date) : '—'} ·{' '}
                    {req.servings_or_weight || '—'}
                  </p>
                  {req.design_notes && <p className="text-xs text-brand-ink">{req.design_notes}</p>}
                  {req.reference_image_paths?.length > 0 && (
                    <Button
                      size="sm"
                      variant="soft"
                      onClick={() => handleViewRequestImages(req.reference_image_paths)}
                    >
                      View Private Reference Images ({req.reference_image_paths.length})
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Order Detail Modal */}
      <Modal
        open={Boolean(detailModal)}
        onClose={() => setDetailModal(null)}
        title={detailModal?.order?.order_number ? `Order ${detailModal.order.order_number}` : 'Order Details'}
        maxWidth="max-w-3xl"
      >
        {detailLoading ? (
          <LoadingSpinner label="Loading order details..." />
        ) : (
          detailModal?.order && (
            <div className="space-y-5 text-sm">
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-brand-border bg-brand-ivory/50 p-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-bold uppercase text-brand-muted">Customer</p>
                  <p className="mt-1 font-semibold">{detailModal.order.customer_name}</p>
                  <p className="text-xs text-brand-muted">{detailModal.order.customer_phone}</p>
                  <p className="text-xs text-brand-muted">{detailModal.order.customer_email || '—'}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-brand-muted">Fulfilment</p>
                  <p className="mt-1 font-semibold">{titleCaseEnum(detailModal.order.fulfilment_type)}</p>
                  <p className="text-xs text-brand-muted">
                    Date:{' '}
                    {detailModal.order.scheduled_date
                      ? formatDate(detailModal.order.scheduled_date)
                      : '—'}
                  </p>
                  <p className="text-xs text-brand-muted">
                    Slot: {detailModal.order.time_slot_snapshot || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-brand-muted">Amounts</p>
                  <p className="mt-1 font-semibold text-brand-cocoa">
                    Total: {formatCurrency(detailModal.order.grand_total)}
                  </p>
                  <p className="text-xs text-brand-muted">
                    Collected: {formatCurrency(detailModal.order.amount_collected)}
                  </p>
                  <p className="text-xs text-brand-muted">
                    Refunded: {formatCurrency(detailModal.order.refunded_amount)}
                  </p>
                </div>
              </div>

              {/* Independent Status Controls */}
              <div className="space-y-3 rounded-xl border border-brand-border bg-white p-4">
                <p className="text-xs font-bold uppercase text-brand-cocoa">
                  Update Distinct Statuses
                </p>
                <FormField label="Status Change Note (Optional)">
                  <TextInput
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Reason or bakery update note..."
                  />
                </FormField>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <FormField label="Order Status">
                    <SelectInput
                      disabled={updatingStatus}
                      value={detailModal.order.order_status}
                      onChange={(e) => handleStatusChange('order', e.target.value)}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {titleCaseEnum(s)}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>
                  <FormField label="Payment Status">
                    <SelectInput
                      disabled={updatingStatus}
                      value={detailModal.order.payment_status}
                      onChange={(e) => handleStatusChange('payment', e.target.value)}
                    >
                      {PAYMENT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {titleCaseEnum(s)}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>
                  <FormField label="Fulfilment Status">
                    <SelectInput
                      disabled={updatingStatus}
                      value={detailModal.order.fulfilment_status}
                      onChange={(e) => handleStatusChange('fulfilment', e.target.value)}
                    >
                      {FULFILMENT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {titleCaseEnum(s)}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>
                </div>
              </div>

              {/* Ordered Items */}
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase text-brand-cocoa">Ordered Items</h3>
                <div className="divide-y divide-brand-border rounded-xl border border-brand-border bg-white">
                  {detailModal.items.map((item) => (
                    <div key={item.id} className="p-3 text-xs">
                      <div className="flex justify-between font-semibold">
                        <span>
                          {item.quantity} × {item.product_name_snapshot}
                        </span>
                        <span>{formatCurrency(item.line_total)}</span>
                      </div>
                      {item.personalized_message && (
                        <p className="mt-1 text-brand-deep-rose">
                          Cake Message: &ldquo;{item.personalized_message}&rdquo;
                        </p>
                      )}
                      {item.special_instructions && (
                        <p className="mt-0.5 text-brand-muted">
                          Instructions: {item.special_instructions}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Internal Notes */}
              <div className="space-y-2">
                <FormField label="Internal Bakery Notes">
                  <TextArea
                    rows={2}
                    value={internalNotes}
                    onChange={(e) => setInternalNotes(e.target.value)}
                  />
                </FormField>
                <Button size="sm" variant="secondary" onClick={handleSaveNotes} loading={updatingStatus}>
                  Save Internal Notes
                </Button>
              </div>

              {/* Cancellation Requests */}
              {detailModal.cancellations?.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase text-brand-cocoa">
                    Cancellation Requests
                  </h3>
                  {detailModal.cancellations.map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-border bg-white p-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold">{c.reason}</p>
                        <Badge tone="warning">{titleCaseEnum(c.status)}</Badge>
                      </div>
                      {c.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="soft"
                            onClick={async () => {
                              await resolveCancellationRequest(c.id, 'approved');
                              await openOrderDetail(detailModal.order.id);
                            }}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={async () => {
                              await resolveCancellationRequest(c.id, 'rejected');
                              await openOrderDetail(detailModal.order.id);
                            }}
                          >
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Status History */}
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase text-brand-cocoa">
                  Status History
                </h3>
                {detailModal.history.length === 0 ? (
                  <p className="text-xs text-brand-muted">No status transitions recorded yet.</p>
                ) : (
                  <div className="space-y-1.5 text-xs">
                    {detailModal.history.map((h) => (
                      <div key={h.id} className="rounded-lg border border-brand-border bg-white px-3 py-2">
                        <span className="font-semibold">{titleCaseEnum(h.status_domain)}</span>:{' '}
                        {h.from_status || '—'} → <strong>{h.to_status}</strong> ·{' '}
                        <span className="text-brand-muted">{formatDateTime(h.created_at)}</span>
                        {h.note && <p className="mt-0.5 text-brand-muted">{h.note}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </Modal>

      {/* Signed Reference Images Modal */}
      <Modal
        open={signedUrls.length > 0}
        onClose={() => setSignedUrls([])}
        title="Custom Cake Reference Images"
        subtitle="Time-limited private signed URLs (expires in 5 minutes)."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {signedUrls.map((url) => (
            <img
              key={url}
              src={url}
              alt="Customer cake reference"
              className="max-h-72 w-full rounded-xl border border-brand-border object-contain bg-white"
            />
          ))}
        </div>
      </Modal>
    </div>
  );
}
