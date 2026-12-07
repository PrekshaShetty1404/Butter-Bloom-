import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Heart,
  Instagram,
  Mail,
  MapPin,
  Menu,
  Minus,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { fetchStorefrontBootstrap } from '../../services/storefrontService';
import { formatCurrency } from '../../lib/formatters';
import logoImg from '../../assets/butter-and-bloom-logo.png';

export function StorefrontLayout() {
  const { user, isAdmin } = useAuth();
  const {
    items,
    itemCount,
    drawerOpen,
    setDrawerOpen,
    pricing,
    updateQuantity,
    removeItem,
  } = useCart();
  const { count: wishlistCount } = useWishlist();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [meta, setMeta] = useState({
    brand: { brand_name: 'Butter & Bloom', tagline: 'Bakery • Patisserie • Desserts' },
    categories: [],
    contentBlocks: [],
    promotions: [],
    storeConfig: null,
  });

  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    fetchStorefrontBootstrap()
      .then((res) => {
        if (active) setMeta(res);
      })
      .catch((err) => console.warn('Storefront bootstrap warning:', err.message));
    return () => {
      active = false;
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  const topCategories = meta.categories.filter((c) => !c.parent_id).slice(0, 6);
  const activePromo = meta.promotions?.[0];
  const announcementText =
    activePromo?.title ||
    'Handcrafted artisan cakes & patisserie in Udupi · Pre-order for your celebrations';

  return (
    <div className="flex min-h-screen flex-col bg-brand-ivory text-brand-ink">
      {/* 1. Slim Blush Announcement Strip (DESIGN.md Section 6.1) */}
      <div className="flex min-h-[34px] items-center justify-center bg-brand-blush px-4 py-1.5 text-center text-xs font-medium text-brand-ink">
        <Link to="/shop" className="hover:underline">
          {announcementText}
        </Link>
      </div>

      {/* 2. Warm-White Navigation Header (DESIGN.md Section 6.2) */}
      <header className="sticky top-0 z-30 border-b border-brand-border bg-brand-warm-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-[76px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          {/* Mobile Menu Trigger + Left Desktop Links */}
          <div className="flex items-center gap-3 lg:flex-1">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-brand-cocoa hover:bg-brand-ivory lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `text-[13.5px] font-medium transition-colors ${
                    isActive ? 'text-brand-deep-rose font-semibold' : 'text-brand-ink hover:text-brand-deep-rose'
                  }`
                }
              >
                Home
              </NavLink>
              <NavLink
                to="/shop"
                className={({ isActive }) =>
                  `text-[13.5px] font-medium transition-colors ${
                    isActive ? 'text-brand-deep-rose font-semibold' : 'text-brand-ink hover:text-brand-deep-rose'
                  }`
                }
              >
                Shop
              </NavLink>
              <NavLink
                to="/custom-cakes"
                className={({ isActive }) =>
                  `text-[13.5px] font-medium transition-colors ${
                    isActive ? 'text-brand-deep-rose font-semibold' : 'text-brand-ink hover:text-brand-deep-rose'
                  }`
                }
              >
                Custom Cakes
              </NavLink>
              <NavLink
                to="/about"
                className={({ isActive }) =>
                  `text-[13.5px] font-medium transition-colors ${
                    isActive ? 'text-brand-deep-rose font-semibold' : 'text-brand-ink hover:text-brand-deep-rose'
                  }`
                }
              >
                About
              </NavLink>
              <NavLink
                to="/contact"
                className={({ isActive }) =>
                  `text-[13.5px] font-medium transition-colors ${
                    isActive ? 'text-brand-deep-rose font-semibold' : 'text-brand-ink hover:text-brand-deep-rose'
                  }`
                }
              >
                Contact
              </NavLink>
            </nav>
          </div>

          {/* Centered Brand Logo & Wordmark */}
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <img
              src={meta.brand?.logo_url || logoImg}
              alt={meta.brand?.brand_name || 'Butter & Bloom'}
              className="h-12 w-12 rounded-full border border-brand-border bg-white object-contain p-0.5 sm:h-13 sm:w-13"
            />
            <div className="hidden text-left sm:block">
              <span className="block font-display text-2xl font-semibold leading-none text-brand-cocoa">
                {meta.brand?.brand_name || 'Butter & Bloom'}
              </span>
              <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.2em] text-brand-muted">
                Patisserie · Udupi
              </span>
            </div>
          </Link>

          {/* Right Utility Icons */}
          <div className="flex items-center justify-end gap-1 sm:gap-2 lg:flex-1">
            <button
              type="button"
              aria-label="Search products"
              onClick={() => setSearchOpen((v) => !v)}
              className="flex h-11 w-11 items-center justify-center rounded-full text-brand-cocoa hover:bg-brand-ivory"
            >
              <Search className="h-[19px] w-[19px]" />
            </button>

            <Link
              to={user ? '/account' : '/customer/login'}
              aria-label="Customer account"
              className="flex h-11 w-11 items-center justify-center rounded-full text-brand-cocoa hover:bg-brand-ivory"
            >
              <User className="h-[19px] w-[19px]" />
            </Link>

            <Link
              to="/account?tab=wishlist"
              aria-label="Wishlist"
              className="relative flex h-11 w-11 items-center justify-center rounded-full text-brand-cocoa hover:bg-brand-ivory"
            >
              <Heart className="h-[19px] w-[19px]" />
              {wishlistCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-deep-rose px-1 text-[10px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              aria-label="Open shopping cart"
              onClick={() => setDrawerOpen(true)}
              className="relative flex h-11 items-center gap-1.5 rounded-full border border-brand-border bg-white px-3 text-brand-cocoa hover:border-brand-rose"
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              {itemCount > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-deep-rose px-1.5 text-[11px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-brand-border bg-brand-warm-white px-4 py-3">
            <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-2xl gap-2">
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cakes, macarons, brownies, gift hampers..."
                className="min-h-[44px] flex-1 rounded-full border border-brand-border bg-white px-4 text-sm outline-none focus:border-brand-rose"
              />
              <button
                type="submit"
                className="min-h-[44px] rounded-full bg-brand-deep-rose px-5 text-xs font-semibold text-white hover:bg-[#914E57]"
              >
                Search
              </button>
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-full text-brand-muted hover:bg-brand-ivory"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-brand-ink/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex w-80 max-w-[85vw] flex-col bg-brand-warm-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-brand-border pb-4">
              <span className="font-display text-2xl font-semibold text-brand-cocoa">
                Butter &amp; Bloom
              </span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-brand-muted hover:bg-brand-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="mt-4 flex gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search treats..."
                className="min-h-[42px] flex-1 rounded-lg border border-brand-border bg-white px-3 text-sm"
              />
              <button
                type="submit"
                className="rounded-lg bg-brand-deep-rose px-3 text-xs font-semibold text-white"
              >
                Go
              </button>
            </form>

            <nav className="mt-5 flex-1 space-y-1 overflow-y-auto">
              {[
                { label: 'Home', to: '/' },
                { label: 'Shop All Treats', to: '/shop' },
                { label: 'Custom Cake Builder', to: '/custom-cakes' },
                { label: 'Request Custom Quote', to: '/custom-enquiry' },
                { label: 'Track Order', to: '/track-order' },
                { label: 'About Us', to: '/about' },
                { label: 'FAQs', to: '/faqs' },
                { label: 'Contact', to: '/contact' },
                { label: user ? 'My Account' : 'Customer Sign In', to: user ? '/account' : '/customer/login' },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-brand-ink hover:bg-pink-pale/50"
                >
                  {link.label}
                </Link>
              ))}

              {topCategories.length > 0 && (
                <div className="pt-4">
                  <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-brand-muted">
                    Categories
                  </p>
                  <div className="mt-1 space-y-0.5">
                    {topCategories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/shop/${cat.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex min-h-[40px] items-center rounded-lg px-3 text-xs font-medium text-brand-cocoa hover:bg-brand-ivory"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </nav>
          </div>
        </div>
      )}

      {/* Slide-Over Cart Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-brand-ink/40"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-brand-warm-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-brand-border px-5 py-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-brand-cocoa">Your Bag</h2>
                <p className="text-xs text-brand-muted">{itemCount} item(s)</p>
              </div>
              <button
                type="button"
                aria-label="Close bag"
                onClick={() => setDrawerOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-brand-muted hover:bg-brand-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="mb-3 h-10 w-10 text-brand-blush" />
                  <p className="font-display text-xl font-semibold text-brand-cocoa">
                    Your bag is empty
                  </p>
                  <p className="mt-1 text-xs text-brand-muted">
                    Explore handmade cakes, macarons, and celebration treats.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setDrawerOpen(false)}
                    className="mt-5 inline-flex min-h-[42px] items-center rounded-full bg-brand-deep-rose px-6 text-xs font-semibold text-white"
                  >
                    Browse Collection
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-3 rounded-xl border border-brand-border bg-white p-3"
                    >
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.product_name}
                          className="h-20 w-16 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-lg bg-pink-pale/50 text-brand-deep-rose">
                          <Sparkles className="h-5 w-5" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/product/${item.product_slug}`}
                            onClick={() => setDrawerOpen(false)}
                            className="truncate text-sm font-semibold text-brand-ink hover:text-brand-deep-rose"
                          >
                            {item.product_name}
                          </Link>
                          <button
                            type="button"
                            aria-label="Remove item"
                            onClick={() => removeItem(item.id)}
                            className="text-brand-muted hover:text-error"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        {item.selected_options_snapshot?.length > 0 && (
                          <p className="mt-0.5 text-[11px] text-brand-muted">
                            {item.selected_options_snapshot
                              .map((o) => `${o.option_name}: ${o.label}`)
                              .join(' · ')}
                          </p>
                        )}
                        {item.personalized_message && (
                          <p className="mt-0.5 text-[11px] text-brand-deep-rose">
                            Message: &ldquo;{item.personalized_message}&rdquo;
                          </p>
                        )}

                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-brand-border">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="flex h-7 w-7 items-center justify-center text-brand-cocoa hover:bg-brand-ivory rounded-l-full"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="flex h-7 w-7 items-center justify-center text-brand-cocoa hover:bg-brand-ivory rounded-r-full"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-brand-cocoa">
                            {formatCurrency(
                              (item.unit_price_display || 0) * item.quantity
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-brand-border bg-brand-warm-white p-5 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-brand-muted">Validated Subtotal</span>
                  <span className="font-semibold text-brand-cocoa">
                    {formatCurrency(
                      pricing
                        ? Number(pricing.subtotal_amount || 0) + Number(pricing.customization_total || 0)
                        : items.reduce((s, i) => s + (i.unit_price_display || 0) * i.quantity, 0)
                    )}
                  </span>
                </div>
                <p className="text-[11px] text-brand-muted">
                  Delivery charges, coupons, and applicable taxes are finalized at checkout.
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/cart"
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-brand-border bg-white text-xs font-semibold text-brand-cocoa hover:bg-brand-ivory"
                  >
                    View Bag
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-brand-deep-rose text-xs font-semibold text-white hover:bg-[#914E57]"
                  >
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        <Outlet context={meta} />
      </main>

      {/* Storefront Footer (DESIGN.md Section 5.1 & Phase 2 Section 4L) */}
      <footer className="border-t border-brand-border bg-brand-warm-white">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-10">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src={meta.brand?.logo_url || logoImg}
                alt="Butter & Bloom"
                className="h-11 w-11 rounded-full border border-brand-border bg-white object-contain p-0.5"
              />
              <div>
                <p className="font-display text-xl font-semibold text-brand-cocoa">
                  {meta.brand?.brand_name || 'Butter & Bloom'}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-brand-muted">
                  {meta.brand?.tagline || 'Bakery • Patisserie • Desserts'}
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-brand-muted">
              {meta.brand?.brand_description ||
                'Artisan cakes, cupcakes, brownies, cookies, macarons, and celebration hampers crafted fresh in Udupi, Karnataka.'}
            </p>
            <div className="flex gap-2 pt-1">
              {meta.brand?.social_links?.instagram && (
                <a
                  href={meta.brand.social_links.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border bg-white text-brand-cocoa hover:border-brand-rose hover:text-brand-deep-rose"
                >
                  <Instagram className="h-4 w-4" />
                </a>
              )}
              {meta.storeConfig?.whatsapp_contact_url && (
                <a
                  href={meta.storeConfig.whatsapp_contact_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 items-center rounded-full border border-brand-border bg-white px-3 text-xs font-semibold text-brand-cocoa hover:border-brand-rose"
                >
                  WhatsApp Us
                </a>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-brand-cocoa">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-brand-muted">
              <li><Link to="/shop" className="hover:text-brand-deep-rose">All Bakery Treats</Link></li>
              <li><Link to="/custom-cakes" className="hover:text-brand-deep-rose">Custom Cake Builder</Link></li>
              <li><Link to="/custom-enquiry" className="hover:text-brand-deep-rose">Request Custom Quote</Link></li>
              <li><Link to="/track-order" className="hover:text-brand-deep-rose">Track Your Order</Link></li>
              <li><Link to="/about" className="hover:text-brand-deep-rose">Our Story</Link></li>
              <li><Link to="/faqs" className="hover:text-brand-deep-rose">FAQs</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-brand-cocoa">
              Categories &amp; Policies
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-brand-muted">
              {topCategories.slice(0, 4).map((c) => (
                <li key={c.id}>
                  <Link to={`/shop/${c.slug}`} className="hover:text-brand-deep-rose">
                    {c.name}
                  </Link>
                </li>
              ))}
              <li><Link to="/policies/privacy" className="hover:text-brand-deep-rose">Privacy Policy</Link></li>
              <li><Link to="/policies/terms" className="hover:text-brand-deep-rose">Terms &amp; Conditions</Link></li>
              <li><Link to="/policies/shipping" className="hover:text-brand-deep-rose">Delivery &amp; Pickup Policy</Link></li>
              <li><Link to="/policies/refunds" className="hover:text-brand-deep-rose">Cancellation &amp; Refund Policy</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-brand-cocoa">
              Contact &amp; Bakery Info
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs text-brand-muted">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-deep-rose" />
                <span>{meta.brand?.address_text || 'Udupi, Karnataka, India'}</span>
              </li>
              {(meta.storeConfig?.public_contact_email || meta.brand?.brand_email) && (
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-brand-deep-rose" />
                  <span>{meta.storeConfig?.public_contact_email || meta.brand?.brand_email}</span>
                </li>
              )}
              {(meta.storeConfig?.public_contact_phone || meta.brand?.brand_phone) && (
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-brand-deep-rose" />
                  <span>{meta.storeConfig?.public_contact_phone || meta.brand?.brand_phone}</span>
                </li>
              )}
              <li className="pt-2">
                <Link
                  to={isAdmin ? '/admin/dashboard' : '/admin/login'}
                  className="text-[11px] font-semibold text-brand-deep-rose hover:underline"
                >
                  {isAdmin ? 'Open Admin Dashboard →' : 'Bakery Admin Login →'}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-brand-border px-4 py-4 text-center text-[11px] text-brand-muted">
          © {new Date().getFullYear()} {meta.brand?.brand_name || 'Butter & Bloom'}. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
