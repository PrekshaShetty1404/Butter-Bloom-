import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, Info, MapPin, ShieldCheck, Truck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import {
  checkDateAvailability,
  fetchFulfilmentOptions,
  placeCustomerOrder,
} from '../../services/storefrontService';
import { fetchMyAddresses } from '../../services/customerPortalService';
import { formatCurrency } from '../../lib/formatters';
import {
  Badge,
  Button,
  Card,
  ErrorBanner,
  LoadingSpinner,
  PageHeader,
} from '../../components/common/UI';
import {
  FormField,
  SelectInput,
  TextArea,
  TextInput,
  ToggleSwitch,
} from '../../components/forms/FormControls';

export function CheckoutPage() {
  const { user, profile } = useAuth();
  const {
    items,
    couponCode,
    fulfilmentType,
    setFulfilmentType,
    deliveryAreaId,
    setDeliveryAreaId,
    pricing,
    clearCart,
  } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [options, setOptions] = useState({
    deliveryAreas: [],
    pickupLocations: [],
    timeSlots: [],
    holidays: [],
    storeConfig: null,
  });
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [dateWarning, setDateWarning] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  const [form, setForm] = useState({
    customer_name: profile?.full_name || '',
    customer_email: profile?.email || user?.email || '',
    customer_phone: profile?.phone || '',
    pickup_location_id: '',
    scheduled_date: '',
    time_slot_id: '',
    address_line_1: '',
    address_line_2: '',
    landmark: '',
    city: 'Udupi',
    pincode: '',
    is_gift: false,
    recipient_name: '',
    recipient_phone: '',
    gift_message: '',
    delivery_instructions: '',
    payment_method: 'online_pending',
  });

  useEffect(() => {
    let active = true;
    const loadCheckout = async () => {
      setLoading(true);
      try {
        const fulf = await fetchFulfilmentOptions();
        if (!active) return;
        setOptions(fulf);

        if (fulf.pickupLocations?.length > 0) {
          setForm((p) => ({ ...p, pickup_location_id: fulf.pickupLocations[0].id }));
        }
        if (fulf.deliveryAreas?.length > 0 && !deliveryAreaId) {
          setDeliveryAreaId(fulf.deliveryAreas[0].id);
        }

        if (user) {
          try {
            const addrRes = await fetchMyAddresses(user, profile);
            if (!active) return;
            setSavedAddresses(addrRes.addresses);
            const def = addrRes.addresses.find((a) => a.is_default) || addrRes.addresses[0];
            if (def) {
              setSelectedAddressId(def.id);
              setForm((p) => ({
                ...p,
                customer_name: p.customer_name || def.recipient_name,
                customer_phone: p.customer_phone || def.recipient_phone,
                address_line_1: def.address_line_1,
                address_line_2: def.address_line_2 || '',
                landmark: def.landmark || '',
                city: def.city || 'Udupi',
                pincode: def.pincode || '',
              }));
            }
          } catch {
            // Non-blocking if customer addresses unavailable
          }
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load checkout configuration.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadCheckout();
    return () => {
      active = false;
    };
  }, [user, profile, deliveryAreaId, setDeliveryAreaId]);

  // Calculate earliest allowed date based on max lead time
  const leadHours = pricing?.max_lead_time_hours ?? options.storeConfig?.default_lead_time_hours ?? 24;
  const minDateObj = new Date(Date.now() + leadHours * 60 * 60 * 1000);
  const minDateStr = minDateObj.toISOString().slice(0, 10);

  const handleDateChange = async (dateVal) => {
    setForm((p) => ({ ...p, scheduled_date: dateVal }));
    setDateWarning('');
    if (!dateVal) return;

    try {
      const avail = await checkDateAvailability(dateVal);
      if (
        (fulfilmentType === 'delivery' && avail.block_delivery) ||
        (fulfilmentType === 'pickup' && avail.block_pickup)
      ) {
        setDateWarning(`Unavailable date: ${avail.holiday_reason || 'Bakery holiday'}`);
      } else if (avail.capacity_full) {
        setDateWarning('Daily baking capacity is full on this date. Please choose another date.');
      }
    } catch {
      // ignore preview error; server enforces on submit
    }
  };

  const handleSelectSavedAddress = (addrId) => {
    setSelectedAddressId(addrId);
    const addr = savedAddresses.find((a) => a.id === addrId);
    if (addr) {
      setForm((p) => ({
        ...p,
        address_line_1: addr.address_line_1,
        address_line_2: addr.address_line_2 || '',
        landmark: addr.landmark || '',
        city: addr.city || 'Udupi',
        pincode: addr.pincode || '',
      }));
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    if (dateWarning) {
      setError(dateWarning);
      return;
    }
    if (fulfilmentType === 'delivery' && options.deliveryAreas.length > 0 && !deliveryAreaId) {
      setError('Please select a serviceable Udupi delivery locality.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customer_name: form.customer_name,
        customer_email: form.customer_email,
        customer_phone: form.customer_phone,
        fulfilment_type: fulfilmentType,
        delivery_area_id: fulfilmentType === 'delivery' ? deliveryAreaId || null : null,
        pickup_location_id: fulfilmentType === 'pickup' ? form.pickup_location_id || null : null,
        delivery_address:
          fulfilmentType === 'delivery'
            ? {
                address_line_1: form.address_line_1,
                address_line_2: form.address_line_2,
                landmark: form.landmark,
                city: form.city,
                pincode: form.pincode,
              }
            : {},
        scheduled_date: form.scheduled_date,
        time_slot_id: form.time_slot_id || null,
        is_gift: form.is_gift,
        recipient_name: form.recipient_name,
        recipient_phone: form.recipient_phone,
        gift_message: form.gift_message,
        delivery_instructions: form.delivery_instructions,
        coupon_code: couponCode || null,
        payment_method: form.payment_method,
        items: items.map((i) => ({
          product_id: i.product_id,
          variant_id: i.variant_id || null,
          option_value_ids: i.option_value_ids || [],
          selected_options: i.selected_options_snapshot || [],
          personalized_message: i.personalized_message || null,
          special_instructions: i.special_instructions || null,
          quantity: i.quantity,
        })),
      };

      const orderRes = await placeCustomerOrder(payload);
      await clearCart();
      setPlacedOrder(orderRes);
      toast.success(`Order ${orderRes.order_number} placed successfully!`);
    } catch (err) {
      setError(err.message || 'Unable to place order. Please review your details.');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14">
        <Card className="space-y-4 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
          <p className="text-[11px] font-bold uppercase tracking-widest text-brand-deep-rose">
            Order Confirmation
          </p>
          <h1 className="font-display text-3xl font-semibold text-brand-cocoa">
            Thank You for Your Order!
          </h1>
          <p className="text-sm text-brand-muted">
            Order Number: <strong className="text-brand-cocoa">{placedOrder.order_number}</strong>
          </p>

          <div className="space-y-2 rounded-xl border border-brand-border bg-brand-ivory/60 p-4 text-left text-xs">
            <div className="flex justify-between">
              <span className="text-brand-muted">Order Status</span>
              <Badge tone="blush">{placedOrder.order_status}</Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-muted">Payment Status</span>
              <Badge tone="warning">{placedOrder.payment_status} (No gateway active)</Badge>
            </div>
            <div className="flex justify-between font-semibold text-brand-cocoa">
              <span>Grand Total</span>
              <span>{formatCurrency(placedOrder.grand_total)}</span>
            </div>
          </div>

          <p className="text-xs text-brand-muted">
            Online payment processing will be connected in Phase 3. Your order has been safely recorded in a pending-payment state and will never be falsely marked paid.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to={`/track-order?order=${encodeURIComponent(placedOrder.order_number)}`}>
              <Button className="rounded-full">Track Order</Button>
            </Link>
            <Link to="/shop">
              <Button variant="secondary" className="rounded-full">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <Card className="space-y-4">
          <h1 className="font-display text-3xl font-semibold text-brand-cocoa">
            Your Bag is Empty
          </h1>
          <p className="text-sm text-brand-muted">Add bakery treats before proceeding to checkout.</p>
          <Button onClick={() => navigate('/shop')} className="rounded-full">
            Browse Products
          </Button>
        </Card>
      </div>
    );
  }

  const eligibleSlots = options.timeSlots.filter(
    (s) => s.fulfilment_type === 'both' || s.fulfilment_type === fulfilmentType
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <PageHeader
        eyebrow="Checkout"
        title="Schedule & Place Order"
        description="Complete your order as a registered customer or guest. All prices, slots, and capacity are validated server-side."
      />

      <ErrorBanner error={error} />

      {loading ? (
        <LoadingSpinner label="Preparing checkout options..." />
      ) : (
        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* 1. Customer Contact */}
            <Card className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
                  1. Contact Information
                </h2>
                {!user && (
                  <Link
                    to="/customer/login"
                    className="text-xs font-semibold text-brand-deep-rose hover:underline"
                  >
                    Have an account? Sign In →
                  </Link>
                )}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <FormField label="Full Name" required>
                  <TextInput
                    required
                    value={form.customer_name}
                    onChange={(e) => setForm((p) => ({ ...p, customer_name: e.target.value }))}
                  />
                </FormField>
                <FormField label="Phone Number" required>
                  <TextInput
                    required
                    value={form.customer_phone}
                    onChange={(e) => setForm((p) => ({ ...p, customer_phone: e.target.value }))}
                    placeholder="+91 ..."
                  />
                </FormField>
                <FormField label="Email Address">
                  <TextInput
                    type="email"
                    value={form.customer_email}
                    onChange={(e) => setForm((p) => ({ ...p, customer_email: e.target.value }))}
                  />
                </FormField>
              </div>
            </Card>

            {/* 2. Delivery or Pickup */}
            <Card className="space-y-4">
              <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
                2. Delivery or Bakery Pickup
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFulfilmentType('delivery')}
                  className={`flex min-h-[54px] items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition-colors ${
                    fulfilmentType === 'delivery'
                      ? 'border-brand-deep-rose bg-pink-pale text-brand-deep-rose'
                      : 'border-brand-border bg-white text-brand-cocoa'
                  }`}
                >
                  <Truck className="h-4 w-4" />
                  Udupi Delivery
                </button>
                <button
                  type="button"
                  onClick={() => setFulfilmentType('pickup')}
                  className={`flex min-h-[54px] items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition-colors ${
                    fulfilmentType === 'pickup'
                      ? 'border-brand-deep-rose bg-pink-pale text-brand-deep-rose'
                      : 'border-brand-border bg-white text-brand-cocoa'
                  }`}
                >
                  <MapPin className="h-4 w-4" />
                  Bakery Pickup
                </button>
              </div>

              {fulfilmentType === 'delivery' ? (
                <div className="space-y-4 pt-2">
                  {options.deliveryAreas.length === 0 ? (
                    <div className="rounded-xl border border-warning/30 bg-[#9A641F]/10 p-3 text-xs text-[#6B4310]">
                      Delivery areas have not yet been configured in the Admin Panel. Please choose Bakery Pickup or configure Udupi localities in Admin → Shipping &amp; Pickup.
                    </div>
                  ) : (
                    <FormField label="Select Serviceable Udupi Area" required>
                      <SelectInput
                        required
                        value={deliveryAreaId}
                        onChange={(e) => setDeliveryAreaId(e.target.value)}
                      >
                        <option value="">Choose locality...</option>
                        {options.deliveryAreas.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.locality_name}, {a.city} — Fee: {formatCurrency(a.delivery_fee)}
                            {a.free_delivery_threshold
                              ? ` (Free above ${formatCurrency(a.free_delivery_threshold)})`
                              : ''}
                          </option>
                        ))}
                      </SelectInput>
                    </FormField>
                  )}

                  {savedAddresses.length > 0 && (
                    <FormField label="Use Saved Address">
                      <SelectInput
                        value={selectedAddressId}
                        onChange={(e) => handleSelectSavedAddress(e.target.value)}
                      >
                        <option value="">Enter a different address below</option>
                        {savedAddresses.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.label}: {a.address_line_1}, {a.city}
                          </option>
                        ))}
                      </SelectInput>
                    </FormField>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField label="Address Line 1" required>
                      <TextInput
                        required
                        value={form.address_line_1}
                        onChange={(e) => setForm((p) => ({ ...p, address_line_1: e.target.value }))}
                      />
                    </FormField>
                    <FormField label="Apartment / Street (Optional)">
                      <TextInput
                        value={form.address_line_2}
                        onChange={(e) => setForm((p) => ({ ...p, address_line_2: e.target.value }))}
                      />
                    </FormField>
                    <FormField label="Landmark">
                      <TextInput
                        value={form.landmark}
                        onChange={(e) => setForm((p) => ({ ...p, landmark: e.target.value }))}
                      />
                    </FormField>
                    <FormField label="PIN Code">
                      <TextInput
                        value={form.pincode}
                        onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))}
                      />
                    </FormField>
                  </div>
                </div>
              ) : (
                <div className="pt-2">
                  {options.pickupLocations.length === 0 ? (
                    <p className="text-xs text-brand-muted">
                      Bakery pickup location details will be confirmed upon order review.
                    </p>
                  ) : (
                    <FormField label="Pickup Location" required>
                      <SelectInput
                        value={form.pickup_location_id}
                        onChange={(e) => setForm((p) => ({ ...p, pickup_location_id: e.target.value }))}
                      >
                        {options.pickupLocations.map((loc) => (
                          <option key={loc.id} value={loc.id}>
                            {loc.location_name} — {loc.address_line_1}, {loc.city}
                          </option>
                        ))}
                      </SelectInput>
                    </FormField>
                  )}
                </div>
              )}
            </Card>

            {/* 3. Date & Time Slot */}
            <Card className="space-y-4">
              <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
                3. Schedule Date &amp; Time Slot
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  label="Preferred Date"
                  required
                  hint={`Earliest date: ${minDateStr} (${leadHours}h preparation lead time)`}
                >
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
                    <TextInput
                      type="date"
                      required
                      min={minDateStr}
                      value={form.scheduled_date}
                      onChange={(e) => handleDateChange(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </FormField>

                <FormField label="Preferred Time Slot">
                  <SelectInput
                    value={form.time_slot_id}
                    onChange={(e) => setForm((p) => ({ ...p, time_slot_id: e.target.value }))}
                  >
                    <option value="">
                      {eligibleSlots.length > 0 ? 'Select time slot...' : 'Flexible / Confirmed by Bakery'}
                    </option>
                    {eligibleSlots.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label} ({s.start_time.slice(0, 5)} – {s.end_time.slice(0, 5)})
                      </option>
                    ))}
                  </SelectInput>
                </FormField>
              </div>

              {dateWarning && (
                <p className="text-xs font-semibold text-error">{dateWarning}</p>
              )}

              <ToggleSwitch
                checked={form.is_gift}
                onChange={(v) => setForm((p) => ({ ...p, is_gift: v }))}
                label="This is a Gift Order"
              />

              {form.is_gift && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField label="Recipient Name">
                    <TextInput
                      value={form.recipient_name}
                      onChange={(e) => setForm((p) => ({ ...p, recipient_name: e.target.value }))}
                    />
                  </FormField>
                  <FormField label="Recipient Phone">
                    <TextInput
                      value={form.recipient_phone}
                      onChange={(e) => setForm((p) => ({ ...p, recipient_phone: e.target.value }))}
                    />
                  </FormField>
                  <div className="sm:col-span-2">
                    <FormField label="Gift Card Message">
                      <TextArea
                        rows={2}
                        value={form.gift_message}
                        onChange={(e) => setForm((p) => ({ ...p, gift_message: e.target.value }))}
                      />
                    </FormField>
                  </div>
                </div>
              )}

              <FormField label="Delivery / Pickup Instructions">
                <TextArea
                  rows={2}
                  value={form.delivery_instructions}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, delivery_instructions: e.target.value }))
                  }
                />
              </FormField>
            </Card>

            {/* 4. Payment Mode (No live gateway in Phase 2) */}
            <Card className="space-y-4">
              <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
                4. Payment Method
              </h2>
              <div className="flex items-start gap-2.5 rounded-xl border border-pink-soft bg-pink-pale/55 p-3.5 text-xs text-brand-cocoa">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-deep-rose" />
                <p>
                  Online payment gateway integration is scheduled for Phase 3. Orders placed with Online Payment Pending remain in <strong>payment_status = pending</strong> until verified payment confirmation.
                </p>
              </div>
              <div className="space-y-2 text-sm">
                <label className="flex items-center gap-3 rounded-xl border border-brand-border bg-white p-3.5">
                  <input
                    type="radio"
                    name="payment_method"
                    checked={form.payment_method === 'online_pending'}
                    onChange={() => setForm((p) => ({ ...p, payment_method: 'online_pending' }))}
                  />
                  <span>Online Payment (Pending Payment Confirmation)</span>
                </label>

                {options.storeConfig?.enable_cod && fulfilmentType === 'delivery' && (
                  <label className="flex items-center gap-3 rounded-xl border border-brand-border bg-white p-3.5">
                    <input
                      type="radio"
                      name="payment_method"
                      checked={form.payment_method === 'cod'}
                      onChange={() => setForm((p) => ({ ...p, payment_method: 'cod' }))}
                    />
                    <span>Cash on Delivery (Enabled by Store)</span>
                  </label>
                )}

                {options.storeConfig?.enable_pay_on_pickup && fulfilmentType === 'pickup' && (
                  <label className="flex items-center gap-3 rounded-xl border border-brand-border bg-white p-3.5">
                    <input
                      type="radio"
                      name="payment_method"
                      checked={form.payment_method === 'pay_on_pickup'}
                      onChange={() => setForm((p) => ({ ...p, payment_method: 'pay_on_pickup' }))}
                    />
                    <span>Pay on Bakery Pickup (Enabled by Store)</span>
                  </label>
                )}
              </div>
            </Card>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-4">
            <Card className="sticky top-24 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-brand-cocoa">
                Order Summary
              </h2>

              <div className="divide-y divide-brand-border text-xs">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between py-2">
                    <span className="text-brand-ink">
                      {item.quantity} × {item.product_name}
                    </span>
                    <span className="font-semibold">
                      {formatCurrency((item.unit_price_display || 0) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-y border-brand-border py-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-brand-muted">Subtotal</span>
                  <span>{formatCurrency(pricing?.subtotal_amount ?? 0)}</span>
                </div>
                {Number(pricing?.customization_total || 0) > 0 && (
                  <div className="flex justify-between">
                    <span className="text-brand-muted">Customization</span>
                    <span>{formatCurrency(pricing.customization_total)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-brand-muted">Delivery Fee</span>
                  <span>{formatCurrency(pricing?.delivery_fee ?? 0)}</span>
                </div>
                {Number(pricing?.coupon_discount || 0) > 0 && (
                  <div className="flex justify-between text-[#355A45]">
                    <span>Coupon ({couponCode})</span>
                    <span>-{formatCurrency(pricing.coupon_discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-xs text-brand-muted">
                  <span>Tax / GST</span>
                  <span>{formatCurrency(pricing?.tax_total ?? 0)}</span>
                </div>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="font-semibold text-brand-cocoa">Final Total</span>
                <span className="text-2xl font-semibold text-brand-cocoa">
                  {formatCurrency(pricing?.grand_total ?? 0)}
                </span>
              </div>

              <Button type="submit" size="lg" loading={submitting} className="w-full rounded-full">
                <ShieldCheck className="h-4 w-4" />
                Place Order
              </Button>
            </Card>
          </div>
        </form>
      )}
    </div>
  );
}
