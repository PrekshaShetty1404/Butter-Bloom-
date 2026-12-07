import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  BadgePercent,
  Bell,
  Boxes,
  ChevronRight,
  FileText,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Palette,
  ReceiptText,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Tags,
  Truck,
  Users,
  Warehouse,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { supabase } from '../../lib/supabaseClient';
import logoImg from '../../assets/butter-and-bloom-logo.png';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Orders', path: '/orders', icon: ShoppingCart },
      { name: 'Customers', path: '/customers', icon: Users },
    ],
  },
  {
    label: 'Catalogue & Stock',
    items: [
      { name: 'Products', path: '/products', icon: Package },
      { name: 'Categories', path: '/categories', icon: Tags },
      { name: 'Variants', path: '/variants', icon: Palette },
      { name: 'Inventory', path: '/inventory', icon: Boxes },
      { name: 'Suppliers', path: '/suppliers', icon: Warehouse },
    ],
  },
  {
    label: 'Commerce Rules',
    items: [
      { name: 'Pricing', path: '/pricing', icon: IndianRupee },
      { name: 'Taxes (GST)', path: '/taxes', icon: ReceiptText },
      { name: 'Coupons', path: '/coupons', icon: BadgePercent },
      { name: 'Shipping & Pickup', path: '/shipping', icon: Truck },
    ],
  },
  {
    label: 'Brand & Operations',
    items: [
      { name: 'Brand Settings', path: '/brand', icon: Award },
      { name: 'Content', path: '/content', icon: FileText },
      { name: 'Staff & Roles', path: '/staff', icon: ShieldCheck },
      { name: 'Website Settings', path: '/settings', icon: Settings },
      { name: 'Notifications', path: '/notifications', icon: Bell },
      { name: 'Activity Logs', path: '/activity', icon: Activity },
    ],
  },
];

const ROUTE_TITLES = {
  '/dashboard': 'Dashboard',
  '/products': 'Products',
  '/products/add': 'Add Product',
  '/categories': 'Categories & Collections',
  '/categories/add': 'Add Category',
  '/variants': 'Variants & Customization',
  '/brand': 'Brand Settings',
  '/suppliers': 'Suppliers Directory',
  '/inventory': 'Inventory & Stock',
  '/pricing': 'Pricing & Rules',
  '/taxes': 'GST & Tax Configuration',
  '/coupons': 'Coupons & Promotions',
  '/orders': 'Orders & Custom Requests',
  '/customers': 'Customers',
  '/staff': 'Staff & Role Permissions',
  '/content': 'Content Management',
  '/shipping': 'Shipping & Pickup Settings',
  '/settings': 'Website & Business Settings',
  '/notifications': 'Notifications',
  '/activity': 'Activity Logs',
};

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { profile, roles, signOut } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    const fetchUnread = async () => {
      if (!supabase) return;
      const { count } = await supabase
        .from('admin_notifications')
        .select('id', { count: 'exact', head: true })
        .eq('is_read', false);
      if (mounted && typeof count === 'number') setUnreadCount(count);
    };
    fetchUnread();
    const timer = setInterval(fetchUnread, 30000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Unable to sign out.');
    }
  };

  const currentTitle =
    ROUTE_TITLES[location.pathname] ||
    (location.pathname.startsWith('/products/') ? 'Edit Product' : 'Admin Panel');

  const roleBadgeLabel = roles.some((r) => r.role_key === 'super_admin')
    ? 'Super Admin'
    : 'Administrator';

  return (
    <div className="flex min-h-screen bg-brand-ivory text-brand-ink">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-brand-ink/35 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Admin navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-brand-border bg-brand-warm-white transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 border-b border-brand-border px-4 py-4">
          <img
            src={logoImg}
            alt="Butter & Bloom"
            className="h-11 w-11 rounded-full border border-brand-border bg-white object-cover p-0.5"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-lg font-semibold leading-tight text-brand-cocoa">
              Butter &amp; Bloom
            </p>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-deep-rose">
              Admin Panel
            </p>
          </div>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-brand-muted hover:bg-brand-ivory lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-brand-muted/80">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `group flex min-h-[40px] items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] transition-colors ${
                          isActive
                            ? 'bg-pink-pale font-semibold text-brand-deep-rose'
                            : 'text-brand-muted hover:bg-brand-ivory hover:text-brand-ink'
                        }`
                      }
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" />
                      <span className="flex-1 truncate">{item.name}</span>
                      {item.path === '/notifications' && unreadCount > 0 && (
                        <span className="rounded-full bg-brand-deep-rose px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {unreadCount}
                        </span>
                      )}
                      <ChevronRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-[.active]:opacity-100" />
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-brand-border p-3.5">
          <div className="mb-3 flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pink-pale text-sm font-bold text-brand-deep-rose">
              {(profile?.full_name || profile?.email || 'A').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-brand-ink">
                {profile?.full_name || roleBadgeLabel}
              </p>
              <p className="truncate text-[11px] text-brand-muted">{profile?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-brand-border bg-white px-3 py-2 text-xs font-semibold text-brand-deep-rose hover:bg-pink-pale/50"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-brand-border bg-brand-warm-white/95 px-4 backdrop-blur-xs sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setSidebarOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-cocoa lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-brand-deep-rose">
                <span>Butter &amp; Bloom</span>
                <span>/</span>
                <span className="truncate text-brand-muted">{currentTitle}</span>
              </div>
              <p className="truncate text-xs text-brand-muted">
                Udupi Patisserie Operations Console
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="View notifications"
              onClick={() => navigate('/notifications')}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-cocoa hover:bg-brand-ivory"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-deep-rose px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
            <div className="hidden items-center gap-2 rounded-full border border-brand-border bg-white px-3 py-1.5 text-xs font-medium text-brand-cocoa sm:flex">
              <span className="h-2 w-2 rounded-full bg-success" />
              <span>{roleBadgeLabel}</span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
