import React, { useCallback, useEffect, useState } from 'react';
import { BadgePercent, Edit2, Plus, Sparkles, Trash2 } from 'lucide-react';
import {
  deleteCoupon,
  deletePromotion,
  fetchCouponsAndPromotions,
  saveCoupon,
  savePromotion,
} from '../../services/couponService';
import { formatCurrency, formatDateTime, titleCaseEnum } from '../../lib/formatters';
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
} from '../../components/common/UI';
import {
  FormField,
  SelectInput,
  TextArea,
  TextInput,
  ToggleSwitch,
} from '../../components/forms/FormControls';

export function CouponsPage() {
  const toast = useToast();
  const [tab, setTab] = useState('coupons');
  const [coupons, setCoupons] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [couponModal, setCouponModal] = useState(null);
  const [couponForm, setCouponForm] = useState({
    code: '',
    description: '',
    discount_type: 'percentage',
    discount_value: 10,
    min_order_amount: 0,
    max_discount_amount: '',
    usage_limit: '',
    per_customer_limit: '',
    valid_from: '',
    valid_until: '',
    is_active: true,
  });

  const [promoModal, setPromoModal] = useState(null);
  const [promoForm, setPromoForm] = useState({
    title: '',
    slug: '',
    promotion_type: 'seasonal_offer',
    badge_text: '',
    description: '',
    cta_label: '',
    cta_destination: '',
    coupon_id: '',
    starts_at: '',
    ends_at: '',
    display_order: 0,
    is_active: false,
  });

  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchCouponsAndPromotions();
      setCoupons(data.coupons);
      setPromotions(data.promotions);
    } catch (err) {
      setError(err.message || 'Unable to load coupons & promotions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveCoupon = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveCoupon(couponModal?.id || null, couponForm);
      toast.success('Coupon saved.');
      setCouponModal(null);
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to save coupon.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePromo = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await savePromotion(promoModal?.id || null, promoForm);
      toast.success('Promotion saved.');
      setPromoModal(null);
      await load();
    } catch (err) {
      toast.error(err.message || 'Unable to save promotion.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Offers & Campaigns"
        title="Coupons & Promotions"
        description="Configure discount codes, minimum order thresholds, usage caps, and seasonal bakery campaigns."
        actions={
          tab === 'coupons' ? (
            <Button
              onClick={() => {
                setCouponForm({
                  code: '',
                  description: '',
                  discount_type: 'percentage',
                  discount_value: 10,
                  min_order_amount: 0,
                  max_discount_amount: '',
                  usage_limit: '',
                  per_customer_limit: '',
                  valid_from: '',
                  valid_until: '',
                  is_active: true,
                });
                setCouponModal({});
              }}
            >
              <Plus className="h-4 w-4" />
              Create Coupon
            </Button>
          ) : (
            <Button
              onClick={() => {
                setPromoForm({
                  title: '',
                  slug: '',
                  promotion_type: 'seasonal_offer',
                  badge_text: '',
                  description: '',
                  cta_label: '',
                  cta_destination: '',
                  coupon_id: '',
                  starts_at: '',
                  ends_at: '',
                  display_order: promotions.length,
                  is_active: false,
                });
                setPromoModal({});
              }}
            >
              <Plus className="h-4 w-4" />
              Create Promotion
            </Button>
          )
        }
      />

      <div className="inline-flex rounded-xl border border-brand-border bg-brand-warm-white p-1">
        <button
          type="button"
          onClick={() => setTab('coupons')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === 'coupons' ? 'bg-pink-pale text-brand-deep-rose' : 'text-brand-muted'
          }`}
        >
          <BadgePercent className="h-4 w-4" />
          Coupons ({coupons.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('promotions')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === 'promotions' ? 'bg-pink-pale text-brand-deep-rose' : 'text-brand-muted'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          Promotions ({promotions.length})
        </button>
      </div>

      <ErrorBanner error={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading offers..." />
      ) : tab === 'coupons' ? (
        <Card padding="p-0 overflow-hidden">
          {coupons.length === 0 ? (
            <EmptyState
              icon={BadgePercent}
              title="No Coupons Created Yet"
              description="Create real discount codes when your promotional terms are finalized."
            />
          ) : (
            <div className="divide-y divide-brand-border">
              {coupons.map((c) => (
                <div key={c.id} className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="rounded bg-pink-pale px-2.5 py-0.5 text-sm font-bold text-brand-deep-rose">
                        {c.code}
                      </code>
                      <Badge tone="neutral">
                        {c.discount_type === 'percentage'
                          ? `${c.discount_value}% OFF`
                          : `${formatCurrency(c.discount_value)} OFF`}
                      </Badge>
                      <Badge tone={c.is_active ? 'success' : 'warning'}>
                        {c.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-brand-muted">
                      Min order: {formatCurrency(c.min_order_amount)} · Used: {c.used_count}
                      {c.usage_limit ? ` / ${c.usage_limit}` : ''}
                      {c.valid_until ? ` · Expires ${formatDateTime(c.valid_until)}` : ''}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setCouponForm({
                          code: c.code,
                          description: c.description || '',
                          discount_type: c.discount_type,
                          discount_value: c.discount_value,
                          min_order_amount: c.min_order_amount,
                          max_discount_amount: c.max_discount_amount ?? '',
                          usage_limit: c.usage_limit ?? '',
                          per_customer_limit: c.per_customer_limit ?? '',
                          valid_from: c.valid_from ? c.valid_from.slice(0, 16) : '',
                          valid_until: c.valid_until ? c.valid_until.slice(0, 16) : '',
                          is_active: c.is_active !== false,
                        });
                        setCouponModal(c);
                      }}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-error"
                      onClick={async () => {
                        await deleteCoupon(c.id);
                        toast.success('Coupon deleted.');
                        await load();
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      ) : (
        <Card padding="p-0 overflow-hidden">
          {promotions.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="No Promotional Campaigns Yet"
              description="Manage seasonal offers, festive promotions, and featured collection highlights."
            />
          ) : (
            <div className="divide-y divide-brand-border">
              {promotions.map((p) => (
                <div key={p.id} className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-brand-ink">{p.title}</span>
                      <Badge tone="blush">{titleCaseEnum(p.promotion_type)}</Badge>
                      <Badge tone={p.is_active ? 'success' : 'warning'}>
                        {p.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-brand-muted">
                      {p.coupon?.code ? `Linked Coupon: ${p.coupon.code} · ` : ''}
                      {p.description || 'No description'}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setPromoForm({
                          title: p.title,
                          slug: p.slug,
                          promotion_type: p.promotion_type,
                          badge_text: p.badge_text || '',
                          description: p.description || '',
                          cta_label: p.cta_label || '',
                          cta_destination: p.cta_destination || '',
                          coupon_id: p.coupon_id || '',
                          starts_at: p.starts_at ? p.starts_at.slice(0, 16) : '',
                          ends_at: p.ends_at ? p.ends_at.slice(0, 16) : '',
                          display_order: p.display_order ?? 0,
                          is_active: Boolean(p.is_active),
                        });
                        setPromoModal(p);
                      }}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-error"
                      onClick={async () => {
                        await deletePromotion(p.id);
                        toast.success('Promotion deleted.');
                        await load();
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      <Modal
        open={Boolean(couponModal)}
        onClose={() => setCouponModal(null)}
        title={couponModal?.id ? 'Edit Coupon' : 'Create Coupon'}
      >
        <form onSubmit={handleSaveCoupon} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Coupon Code" required>
              <TextInput
                value={couponForm.code}
                onChange={(e) => setCouponForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                placeholder="BLOOM10"
                required
              />
            </FormField>
            <FormField label="Discount Type">
              <SelectInput
                value={couponForm.discount_type}
                onChange={(e) => setCouponForm((p) => ({ ...p, discount_type: e.target.value }))}
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (INR)</option>
              </SelectInput>
            </FormField>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField label="Discount Value" required>
              <TextInput
                type="number"
                min="0"
                step="0.01"
                value={couponForm.discount_value}
                onChange={(e) => setCouponForm((p) => ({ ...p, discount_value: e.target.value }))}
                required
              />
            </FormField>
            <FormField label="Min Order (INR)">
              <TextInput
                type="number"
                min="0"
                value={couponForm.min_order_amount}
                onChange={(e) => setCouponForm((p) => ({ ...p, min_order_amount: e.target.value }))}
              />
            </FormField>
            <FormField label="Max Discount (INR)">
              <TextInput
                type="number"
                min="0"
                value={couponForm.max_discount_amount}
                onChange={(e) => setCouponForm((p) => ({ ...p, max_discount_amount: e.target.value }))}
                placeholder="Optional"
              />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Total Usage Limit">
              <TextInput
                type="number"
                min="1"
                value={couponForm.usage_limit}
                onChange={(e) => setCouponForm((p) => ({ ...p, usage_limit: e.target.value }))}
                placeholder="Unlimited"
              />
            </FormField>
            <FormField label="Per Customer Limit">
              <TextInput
                type="number"
                min="1"
                value={couponForm.per_customer_limit}
                onChange={(e) => setCouponForm((p) => ({ ...p, per_customer_limit: e.target.value }))}
                placeholder="Unlimited"
              />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Valid From">
              <TextInput
                type="datetime-local"
                value={couponForm.valid_from}
                onChange={(e) => setCouponForm((p) => ({ ...p, valid_from: e.target.value }))}
              />
            </FormField>
            <FormField label="Valid Until">
              <TextInput
                type="datetime-local"
                value={couponForm.valid_until}
                onChange={(e) => setCouponForm((p) => ({ ...p, valid_until: e.target.value }))}
              />
            </FormField>
          </div>
          <FormField label="Description">
            <TextArea
              rows={2}
              value={couponForm.description}
              onChange={(e) => setCouponForm((p) => ({ ...p, description: e.target.value }))}
            />
          </FormField>
          <ToggleSwitch
            checked={couponForm.is_active}
            onChange={(v) => setCouponForm((p) => ({ ...p, is_active: v }))}
            label="Coupon Active"
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setCouponModal(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Coupon
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(promoModal)}
        onClose={() => setPromoModal(null)}
        title={promoModal?.id ? 'Edit Promotion' : 'Create Promotion'}
      >
        <form onSubmit={handleSavePromo} className="space-y-4">
          <FormField label="Promotion Title" required>
            <TextInput
              value={promoForm.title}
              onChange={(e) => setPromoForm((p) => ({ ...p, title: e.target.value }))}
              required
            />
          </FormField>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Promotion Type">
              <SelectInput
                value={promoForm.promotion_type}
                onChange={(e) => setPromoForm((p) => ({ ...p, promotion_type: e.target.value }))}
              >
                <option value="seasonal_offer">Seasonal Offer</option>
                <option value="festive_promotion">Festive Promotion</option>
                <option value="featured_collection">Featured Collection</option>
                <option value="homepage_offer">Homepage Offer</option>
              </SelectInput>
            </FormField>
            <FormField label="Linked Coupon">
              <SelectInput
                value={promoForm.coupon_id}
                onChange={(e) => setPromoForm((p) => ({ ...p, coupon_id: e.target.value }))}
              >
                <option value="">None</option>
                {coupons.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code}
                  </option>
                ))}
              </SelectInput>
            </FormField>
          </div>
          <FormField label="Description">
            <TextArea
              rows={2}
              value={promoForm.description}
              onChange={(e) => setPromoForm((p) => ({ ...p, description: e.target.value }))}
            />
          </FormField>
          <ToggleSwitch
            checked={promoForm.is_active}
            onChange={(v) => setPromoForm((p) => ({ ...p, is_active: v }))}
            label="Active Campaign"
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setPromoModal(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Promotion
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
