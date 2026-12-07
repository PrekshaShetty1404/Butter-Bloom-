import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Sparkles, Tag, Trash2 } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../lib/formatters';
import { Button, Card, EmptyState, PageHeader } from '../../components/common/UI';

export function CartPage() {
  const {
    items,
    couponCode,
    setCouponCode,
    pricing,
    validatingPricing,
    updateQuantity,
    removeItem,
  } = useCart();
  const toast = useToast();
  const [couponInput, setCouponInput] = useState(couponCode || '');

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const cleaned = couponInput.trim().toUpperCase();
    setCouponCode(cleaned);
    if (!cleaned) {
      toast.info('Coupon removed.');
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14">
        <Card>
          <EmptyState
            icon={ShoppingBag}
            title="Your Shopping Bag is Empty"
            description="Discover handcrafted cakes, cupcakes, brownies, cookies, and macarons freshly prepared in Udupi."
            action={
              <Link to="/shop">
                <Button size="lg" className="rounded-full">
                  Explore Bakery Menu
                </Button>
              </Link>
            }
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <PageHeader
        eyebrow="Shopping Bag"
        title="Review Your Order"
        description="All prices, promotional discounts, coupon rules, and applicable taxes are verified directly against Supabase."
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Items */}
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => {
            const serverItem = pricing?.items?.find(
              (pi) => pi.product_id === item.product_id && (pi.variant_id || null) === (item.variant_id || null)
            );
            const displayUnit = serverItem?.available
              ? Number(serverItem.unit_price) + Number(serverItem.customization_charge || 0)
              : Number(item.unit_price_display || 0);

            return (
              <Card key={item.id} className="flex flex-col gap-4 sm:flex-row sm:items-center">
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.product_name}
                    className="h-24 w-20 shrink-0 rounded-xl border border-brand-border object-cover"
                  />
                ) : (
                  <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-xl bg-pink-pale/50 text-brand-deep-rose">
                    <Sparkles className="h-6 w-6" />
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-1">
                  <Link
                    to={`/product/${item.product_slug}`}
                    className="font-display text-2xl font-semibold text-brand-cocoa hover:text-brand-deep-rose"
                  >
                    {item.product_name}
                  </Link>
                  {item.selected_options_snapshot?.length > 0 && (
                    <p className="text-xs text-brand-muted">
                      {item.selected_options_snapshot
                        .map((o) => `${o.option_name}: ${o.label}`)
                        .join(' · ')}
                    </p>
                  )}
                  {item.personalized_message && (
                    <p className="text-xs text-brand-deep-rose">
                      Message: &ldquo;{item.personalized_message}&rdquo;
                    </p>
                  )}
                  {item.special_instructions && (
                    <p className="text-xs text-brand-muted">
                      Notes: {item.special_instructions}
                    </p>
                  )}
                  {serverItem && serverItem.available === false && (
                    <p className="text-xs font-semibold text-error">{serverItem.reason}</p>
                  )}
                  <p className="text-xs text-brand-muted">
                    Unit price: {formatCurrency(displayUnit)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <span className="text-base font-semibold text-brand-cocoa">
                    {formatCurrency(displayUnit * item.quantity)}
                  </span>

                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center rounded-full border border-brand-border bg-white">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="flex h-9 w-9 items-center justify-center hover:bg-brand-ivory rounded-l-full"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="flex h-9 w-9 items-center justify-center hover:bg-brand-ivory rounded-r-full"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label="Remove product"
                      onClick={() => removeItem(item.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-brand-muted hover:bg-[#FDF3F3] hover:text-error"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}

          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-deep-rose hover:underline"
          >
            ← Continue Shopping
          </Link>
        </div>

        {/* Right: Coupon & Totals */}
        <div className="lg:col-span-4">
          <Card className="sticky top-24 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
              Order Summary
            </h2>

            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="block text-xs font-semibold text-brand-cocoa">
                Discount Coupon Code
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="ENTER CODE"
                    className="min-h-[42px] w-full rounded-lg border border-brand-border bg-white pl-9 pr-3 text-xs uppercase outline-none focus:border-brand-rose"
                  />
                </div>
                <Button type="submit" variant="secondary" size="sm">
                  Apply
                </Button>
              </div>
              {pricing?.coupon_error && (
                <p className="text-xs font-medium text-error">{pricing.coupon_error}</p>
              )}
              {couponCode && !pricing?.coupon_error && Number(pricing?.coupon_discount || 0) > 0 && (
                <p className="text-xs font-medium text-[#355A45]">
                  Coupon <strong>{couponCode}</strong> applied!
                </p>
              )}
            </form>

            <div className="space-y-2 border-y border-brand-border py-4 text-sm">
              <div className="flex justify-between">
                <span className="text-brand-muted">Items Subtotal</span>
                <span>{formatCurrency(pricing?.subtotal_amount ?? 0)}</span>
              </div>
              {Number(pricing?.customization_total || 0) > 0 && (
                <div className="flex justify-between">
                  <span className="text-brand-muted">Customization Charges</span>
                  <span>{formatCurrency(pricing.customization_total)}</span>
                </div>
              )}
              {Number(pricing?.rule_discount || 0) > 0 && (
                <div className="flex justify-between text-[#355A45]">
                  <span>Promotional Savings</span>
                  <span>-{formatCurrency(pricing.rule_discount)}</span>
                </div>
              )}
              {Number(pricing?.coupon_discount || 0) > 0 && (
                <div className="flex justify-between text-[#355A45]">
                  <span>Coupon ({couponCode})</span>
                  <span>-{formatCurrency(pricing.coupon_discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-xs text-brand-muted">
                <span>
                  Tax / GST{' '}
                  {pricing?.tax_info?.gst_active
                    ? pricing.tax_info.is_tax_inclusive
                      ? '(Included)'
                      : `(${pricing.tax_info.cgst_rate}% CGST + ${pricing.tax_info.sgst_rate}% SGST)`
                    : '(Not configured / Inactive)'}
                </span>
                <span>{formatCurrency(pricing?.tax_total ?? 0)}</span>
              </div>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-brand-cocoa">
                Estimated Total {validatingPricing ? '...' : ''}
              </span>
              <span className="text-2xl font-semibold text-brand-cocoa">
                {formatCurrency(pricing?.grand_total ?? 0)}
              </span>
            </div>

            <Link to="/checkout" className="block">
              <Button size="lg" className="w-full rounded-full">
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
