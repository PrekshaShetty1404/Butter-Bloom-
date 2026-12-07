import React, { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Heart,
  LogOut,
  MapPin,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Trash2,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import {
  deleteMyAddress,
  fetchMyAddresses,
  fetchMyOrders,
  fetchMyQuotations,
  fetchMyReviews,
  respondToQuotation,
  saveMyAddress,
} from '../../services/customerPortalService';
import { formatCurrency, formatDate, titleCaseEnum } from '../../lib/formatters';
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
import { FormField, TextInput, ToggleSwitch } from '../../components/forms/FormControls';

export function CustomerAccountPage() {
  const { user, profile, loading: authLoading, updateCustomerProfile, updatePassword, signOut } =
    useAuth();
  const { products: wishlistProducts, toggleWishlist } = useWishlist();
  const { addItem } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [tab, setTab] = useState(searchParams.get('tab') || 'profile');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [profileForm, setProfileForm] = useState({
    fullName: profile?.full_name || '',
    phone: profile?.phone || '',
  });
  const [newPassword, setNewPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [customerId, setCustomerId] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [quotesData, setQuotesData] = useState({ requests: [], quotations: [] });
  const [reviews, setReviews] = useState([]);

  const [addrModal, setAddrModal] = useState(null);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    recipient_name: '',
    recipient_phone: '',
    address_line_1: '',
    address_line_2: '',
    landmark: '',
    locality: '',
    city: 'Udupi',
    state: 'Karnataka',
    pincode: '',
    is_default: false,
  });

  useEffect(() => {
    const qTab = searchParams.get('tab');
    if (qTab) setTab(qTab);
  }, [searchParams]);

  useEffect(() => {
    setProfileForm({
      fullName: profile?.full_name || '',
      phone: profile?.phone || '',
    });
  }, [profile]);

  const loadAccountData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const [addrRes, ordRes, quoteRes, revRes] = await Promise.all([
        fetchMyAddresses(user, profile),
        fetchMyOrders(user.id),
        fetchMyQuotations(user.id),
        fetchMyReviews(user.id),
      ]);
      setCustomerId(addrRes.customerId);
      setAddresses(addrRes.addresses);
      setOrders(ordRes);
      setQuotesData(quoteRes);
      setReviews(revRes);
    } catch (err) {
      setError(err.message || 'Unable to load your account data.');
    } finally {
      setLoading(false);
    }
  }, [user, profile]);

  useEffect(() => {
    if (user) loadAccountData();
  }, [user, loadAccountData]);

  if (authLoading) return <LoadingSpinner label="Loading account..." />;
  if (!user) return <Navigate to="/customer/login" replace />;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateCustomerProfile(profileForm);
      if (newPassword) {
        if (newPassword.length < 8) throw new Error('New password must be at least 8 characters.');
        await updatePassword(newPassword);
        setNewPassword('');
      }
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(err.message || 'Unable to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (!customerId) return;
    try {
      await saveMyAddress(customerId, addrModal?.id || null, addrForm);
      toast.success('Address saved.');
      setAddrModal(null);
      await loadAccountData();
    } catch (err) {
      toast.error(err.message || 'Unable to save address.');
    }
  };

  const handleQuotationDecision = async (qId, decision) => {
    try {
      await respondToQuotation(qId, decision);
      toast.success(`Quotation ${decision}.`);
      await loadAccountData();
    } catch (err) {
      toast.error(err.message || 'Unable to update quotation response.');
    }
  };

  const switchTab = (next) => {
    setTab(next);
    setSearchParams({ tab: next });
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <PageHeader
        eyebrow="Customer Account"
        title={`Hello, ${profile?.full_name || user.email}`}
        description="Manage your profile, Udupi delivery addresses, orders, wishlist, reviews, and custom cake quotations."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={async () => {
              await signOut();
              navigate('/');
            }}
            className="rounded-full"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        }
      />

      <div className="mb-6 flex flex-wrap gap-1.5 rounded-xl border border-brand-border bg-brand-warm-white p-1.5">
        {[
          { key: 'profile', label: 'Profile', icon: User },
          { key: 'addresses', label: `Addresses (${addresses.length})`, icon: MapPin },
          { key: 'orders', label: `My Orders (${orders.length})`, icon: ShoppingBag },
          { key: 'wishlist', label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
          { key: 'quotations', label: `Custom Quotes (${quotesData.quotations.length})`, icon: Sparkles },
          { key: 'reviews', label: `My Reviews (${reviews.length})`, icon: Star },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => switchTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold ${
                tab === t.key ? 'bg-pink-pale text-brand-deep-rose' : 'text-brand-muted'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      <ErrorBanner error={error} onRetry={loadAccountData} />

      {loading ? (
        <LoadingSpinner label="Loading account records..." />
      ) : tab === 'profile' ? (
        <Card className="max-w-xl">
          <h2 className="mb-4 font-display text-2xl font-semibold text-brand-cocoa">
            Personal Details &amp; Security
          </h2>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <FormField label="Email Address">
              <TextInput value={user.email || ''} disabled />
            </FormField>
            <FormField label="Full Name" required>
              <TextInput
                required
                value={profileForm.fullName}
                onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
              />
            </FormField>
            <FormField label="Phone Number">
              <TextInput
                value={profileForm.phone}
                onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
              />
            </FormField>
            <FormField label="Change Password (Optional)" hint="Leave blank to keep your current password.">
              <TextInput
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
              />
            </FormField>
            <Button type="submit" loading={savingProfile} className="rounded-full">
              Save Profile
            </Button>
          </form>
        </Card>
      ) : tab === 'addresses' ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button
              size="sm"
              className="rounded-full"
              onClick={() => {
                setAddrForm({
                  label: 'Home',
                  recipient_name: profile?.full_name || '',
                  recipient_phone: profile?.phone || '',
                  address_line_1: '',
                  address_line_2: '',
                  landmark: '',
                  locality: '',
                  city: 'Udupi',
                  state: 'Karnataka',
                  pincode: '',
                  is_default: addresses.length === 0,
                });
                setAddrModal({});
              }}
            >
              <Plus className="h-4 w-4" />
              Add Address
            </Button>
          </div>
          {addresses.length === 0 ? (
            <Card>
              <EmptyState
                icon={MapPin}
                title="No Saved Addresses"
                description="Save your Udupi delivery addresses for faster checkout."
              />
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {addresses.map((a) => (
                <Card key={a.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-brand-cocoa">{a.label}</span>
                      {a.is_default && <Badge tone="blush">Default</Badge>}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setAddrForm({
                            label: a.label,
                            recipient_name: a.recipient_name,
                            recipient_phone: a.recipient_phone,
                            address_line_1: a.address_line_1,
                            address_line_2: a.address_line_2 || '',
                            landmark: a.landmark || '',
                            locality: a.locality || '',
                            city: a.city,
                            state: a.state,
                            pincode: a.pincode || '',
                            is_default: Boolean(a.is_default),
                          });
                          setAddrModal(a);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-error"
                        onClick={async () => {
                          await deleteMyAddress(a.id);
                          await loadAccountData();
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs font-medium">{a.recipient_name} · {a.recipient_phone}</p>
                  <p className="text-xs text-brand-muted">
                    {a.address_line_1}
                    {a.address_line_2 ? `, ${a.address_line_2}` : ''}, {a.city}, {a.state}{' '}
                    {a.pincode || ''}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </div>
      ) : tab === 'orders' ? (
        orders.length === 0 ? (
          <Card>
            <EmptyState
              icon={ShoppingBag}
              title="No Orders Yet"
              description="Once you place an order, you can track its baking and delivery status here."
              action={
                <Link to="/shop">
                  <Button className="rounded-full">Start Shopping</Button>
                </Link>
              }
            />
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((o) => (
              <Card key={o.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-brand-cocoa">{o.order_number}</span>
                    <span className="ml-2 text-xs text-brand-muted">
                      Placed {formatDate(o.created_at)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge tone="blush">{titleCaseEnum(o.order_status)}</Badge>
                    <Badge tone={o.payment_status === 'paid' ? 'success' : 'warning'}>
                      {titleCaseEnum(o.payment_status)}
                    </Badge>
                    <Badge tone="neutral">{titleCaseEnum(o.fulfilment_status)}</Badge>
                  </div>
                </div>
                <div className="divide-y divide-brand-border rounded-xl border border-brand-border bg-white text-xs">
                  {(o.order_items || []).map((it) => (
                    <div key={it.id} className="flex justify-between p-3">
                      <span>
                        {it.quantity} × {it.product_name_snapshot}
                      </span>
                      <span className="font-semibold">{formatCurrency(it.line_total)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-brand-muted">
                    {titleCaseEnum(o.fulfilment_type)} · Scheduled:{' '}
                    {o.scheduled_date ? formatDate(o.scheduled_date) : '—'}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-brand-cocoa">
                      Total: {formatCurrency(o.grand_total)}
                    </span>
                    <Link
                      to={`/track-order?order=${encodeURIComponent(o.order_number)}`}
                      className="font-semibold text-brand-deep-rose hover:underline"
                    >
                      Track Order →
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : tab === 'wishlist' ? (
        wishlistProducts.length === 0 ? (
          <Card>
            <EmptyState
              icon={Heart}
              title="Your Wishlist is Empty"
              description="Tap the heart icon on any cake or treat to save it here."
              action={
                <Link to="/shop">
                  <Button className="rounded-full">Explore Treats</Button>
                </Link>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {wishlistProducts.map((p) => {
              const img =
                p.product_images?.find((i) => i.is_primary)?.image_url ||
                p.product_images?.[0]?.image_url ||
                null;
              const avail = p.status === 'active' && p.is_available;
              return (
                <Card key={p.id} className="flex flex-col justify-between gap-4">
                  <div className="flex gap-3">
                    {img && (
                      <img
                        src={img}
                        alt={p.name}
                        className="h-20 w-16 rounded-lg object-cover border border-brand-border"
                      />
                    )}
                    <div>
                      <Link
                        to={`/product/${p.slug}`}
                        className="font-display text-xl font-semibold text-brand-cocoa hover:text-brand-deep-rose"
                      >
                        {p.name}
                      </Link>
                      <p className="text-sm font-semibold text-brand-ink">
                        {formatCurrency(p.selling_price)}
                      </p>
                      {!avail && <Badge tone="error">Unavailable</Badge>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {avail && p.product_type !== 'quotation_required' && (
                      <Button
                        size="sm"
                        className="flex-1 rounded-full"
                        onClick={async () => {
                          await addItem({
                            product_id: p.id,
                            product_name: p.name,
                            product_slug: p.slug,
                            image_url: img,
                            unit_price_display: Number(p.selling_price),
                            quantity: 1,
                          });
                          toast.success(`Moved "${p.name}" to bag.`);
                        }}
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        Move to Cart
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => toggleWishlist(p.id)}
                      className="rounded-full"
                    >
                      Remove
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )
      ) : tab === 'quotations' ? (
        <div className="space-y-4">
          {quotesData.quotations.length === 0 && quotesData.requests.length === 0 ? (
            <Card>
              <EmptyState
                icon={Sparkles}
                title="No Custom Cake Enquiries Yet"
                description="Submit a custom design request to receive a personalized bakery quotation."
                action={
                  <Link to="/custom-enquiry">
                    <Button className="rounded-full">Request Custom Cake</Button>
                  </Link>
                }
              />
            </Card>
          ) : (
            <>
              {quotesData.quotations.map((q) => (
                <Card key={q.id} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-brand-cocoa">{q.quotation_number}</span>
                      <span className="ml-2 text-sm font-medium">{q.title}</span>
                    </div>
                    <Badge tone="blush">{titleCaseEnum(q.status)}</Badge>
                  </div>
                  {q.description && <p className="text-xs text-brand-muted">{q.description}</p>}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-base font-semibold text-brand-cocoa">
                      Quoted Total: {formatCurrency(q.total_quoted_amount)}
                    </span>
                    {q.status === 'quoted' && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleQuotationDecision(q.id, 'approved')}
                          className="rounded-full"
                        >
                          Approve Quote
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleQuotationDecision(q.id, 'declined')}
                          className="rounded-full"
                        >
                          Decline
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
              {quotesData.requests.map((r) => (
                <Card key={r.id} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-semibold text-brand-cocoa">{r.request_number}</span> ·{' '}
                    <span>{r.occasion || 'Custom Cake Enquiry'}</span>
                  </div>
                  <Badge tone="neutral">{titleCaseEnum(r.status)}</Badge>
                </Card>
              ))}
            </>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <Card>
              <EmptyState
                icon={Star}
                title="No Reviews Submitted Yet"
                description="Share feedback on any product page after tasting Butter & Bloom treats."
              />
            </Card>
          ) : (
            reviews.map((rev) => (
              <Card key={rev.id} className="space-y-1.5">
                <div className="flex justify-between">
                  <Link
                    to={`/product/${rev.product?.slug}`}
                    className="font-semibold text-brand-cocoa hover:text-brand-deep-rose"
                  >
                    {rev.product?.name || 'Product'}
                  </Link>
                  <span className="text-xs text-brand-muted">{rev.rating} / 5 ★</span>
                </div>
                <p className="text-sm text-brand-muted">{rev.comment}</p>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Address Modal */}
      <Modal
        open={Boolean(addrModal)}
        onClose={() => setAddrModal(null)}
        title={addrModal?.id ? 'Edit Address' : 'Add Delivery Address'}
      >
        <form onSubmit={handleSaveAddress} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField label="Label">
              <TextInput
                value={addrForm.label}
                onChange={(e) => setAddrForm((p) => ({ ...p, label: e.target.value }))}
                placeholder="Home / Work"
              />
            </FormField>
            <FormField label="Recipient Name" required>
              <TextInput
                required
                value={addrForm.recipient_name}
                onChange={(e) => setAddrForm((p) => ({ ...p, recipient_name: e.target.value }))}
              />
            </FormField>
            <FormField label="Recipient Phone" required>
              <TextInput
                required
                value={addrForm.recipient_phone}
                onChange={(e) => setAddrForm((p) => ({ ...p, recipient_phone: e.target.value }))}
              />
            </FormField>
          </div>
          <FormField label="Address Line 1" required>
            <TextInput
              required
              value={addrForm.address_line_1}
              onChange={(e) => setAddrForm((p) => ({ ...p, address_line_1: e.target.value }))}
            />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Address Line 2">
              <TextInput
                value={addrForm.address_line_2}
                onChange={(e) => setAddrForm((p) => ({ ...p, address_line_2: e.target.value }))}
              />
            </FormField>
            <FormField label="Landmark">
              <TextInput
                value={addrForm.landmark}
                onChange={(e) => setAddrForm((p) => ({ ...p, landmark: e.target.value }))}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="City" required>
              <TextInput
                required
                value={addrForm.city}
                onChange={(e) => setAddrForm((p) => ({ ...p, city: e.target.value }))}
              />
            </FormField>
            <FormField label="State">
              <TextInput
                value={addrForm.state}
                onChange={(e) => setAddrForm((p) => ({ ...p, state: e.target.value }))}
              />
            </FormField>
            <FormField label="PIN Code">
              <TextInput
                value={addrForm.pincode}
                onChange={(e) => setAddrForm((p) => ({ ...p, pincode: e.target.value }))}
              />
            </FormField>
          </div>
          <ToggleSwitch
            checked={addrForm.is_default}
            onChange={(v) => setAddrForm((p) => ({ ...p, is_default: v }))}
            label="Set as Default Delivery Address"
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setAddrModal(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Address</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
