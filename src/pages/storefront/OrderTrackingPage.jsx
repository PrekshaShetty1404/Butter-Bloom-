import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch } from 'lucide-react';
import {
  requestOrderCancellation,
  trackOrderByNumberAndPhone,
} from '../../services/storefrontService';
import { formatCurrency, formatDate, formatDateTime, titleCaseEnum } from '../../lib/formatters';
import { useToast } from '../../context/ToastContext';
import { Badge, Button, Card, ErrorBanner, PageHeader } from '../../components/common/UI';
import { FormField, TextArea, TextInput } from '../../components/forms/FormControls';

export function OrderTrackingPage() {
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const [orderNumber, setOrderNumber] = useState(searchParams.get('order') || '');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await trackOrderByNumberAndPhone(orderNumber, phone);
      setOrder(res);
    } catch (err) {
      setOrder(null);
      setError(err.message || 'Order not found.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestCancel = async (e) => {
    e.preventDefault();
    setCancelling(true);
    try {
      await requestOrderCancellation(orderNumber, phone, cancelReason);
      toast.success('Cancellation request sent to the bakery team.');
      setCancelReason('');
    } catch (err) {
      toast.error(err.message || 'Unable to submit cancellation request.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-12">
      <PageHeader
        eyebrow="Live Order Status"
        title="Track Your Order"
        description="Enter your Butter & Bloom Order Number and the phone number used during checkout."
      />

      <Card className="mb-6">
        <form onSubmit={handleTrack} className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end">
          <FormField label="Order Number" required>
            <TextInput
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
              placeholder="BB-261204-XXXXX"
            />
          </FormField>
          <FormField label="Phone Number" required>
            <TextInput
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 ..."
            />
          </FormField>
          <Button type="submit" loading={loading} className="min-h-[44px] rounded-full">
            <PackageSearch className="h-4 w-4" />
            Track Order
          </Button>
        </form>
      </Card>

      <ErrorBanner error={error} />

      {order && (
        <div className="space-y-6">
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
                  Order {order.order_number}
                </h2>
                <p className="text-xs text-brand-muted">
                  Placed on {formatDateTime(order.created_at)} · {titleCaseEnum(order.fulfilment_type)} on{' '}
                  {order.scheduled_date ? formatDate(order.scheduled_date) : '—'}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Badge tone="blush">Order: {titleCaseEnum(order.order_status)}</Badge>
                <Badge tone={order.payment_status === 'paid' ? 'success' : 'warning'}>
                  Payment: {titleCaseEnum(order.payment_status)}
                </Badge>
                <Badge tone="neutral">Fulfilment: {titleCaseEnum(order.fulfilment_status)}</Badge>
              </div>
            </div>

            <div className="divide-y divide-brand-border rounded-xl border border-brand-border bg-white text-xs">
              {(order.items || []).map((item, idx) => (
                <div key={idx} className="flex justify-between p-3">
                  <div>
                    <span className="font-semibold">
                      {item.quantity} × {item.product_name_snapshot}
                    </span>
                    {item.personalized_message && (
                      <p className="text-brand-deep-rose">
                        Message: &ldquo;{item.personalized_message}&rdquo;
                      </p>
                    )}
                  </div>
                  <span className="font-semibold">{formatCurrency(item.line_total)}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between border-t border-brand-border pt-3 text-sm font-semibold text-brand-cocoa">
              <span>Grand Total</span>
              <span>{formatCurrency(order.grand_total)}</span>
            </div>
          </Card>

          {order.history?.length > 0 && (
            <Card className="space-y-3">
              <h3 className="font-display text-2xl font-semibold text-brand-cocoa">
                Status Timeline
              </h3>
              <div className="space-y-2 text-xs">
                {order.history.map((h, idx) => (
                  <div key={idx} className="rounded-lg border border-brand-border bg-white p-3">
                    <span className="font-semibold">{titleCaseEnum(h.status_domain)}</span>:{' '}
                    <strong>{titleCaseEnum(h.to_status)}</strong> ·{' '}
                    <span className="text-brand-muted">{formatDateTime(h.created_at)}</span>
                    {h.note && <p className="mt-0.5 text-brand-muted">{h.note}</p>}
                  </div>
                ))}
              </div>
            </Card>
          )}

          {!['completed', 'cancelled', 'rejected'].includes(order.order_status) && (
            <Card className="space-y-3">
              <h3 className="font-display text-2xl font-semibold text-brand-cocoa">
                Need to Cancel or Modify?
              </h3>
              <form onSubmit={handleRequestCancel} className="space-y-3">
                <FormField label="Reason for Cancellation Request" required>
                  <TextArea
                    rows={2}
                    required
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="Share why you need to cancel (reviewed per bakery notice policy)..."
                  />
                </FormField>
                <Button type="submit" variant="secondary" loading={cancelling} className="rounded-full">
                  Submit Cancellation Request
                </Button>
              </form>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
