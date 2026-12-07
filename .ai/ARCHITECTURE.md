# System Architecture — Butter & Bloom (Phase 1)

> **Last Updated:** 2026-12-03  
> **Selected Phase 1 Architecture:** **Option A — React + Vite + JavaScript + Tailwind CSS + Supabase (PostgreSQL, Auth, RLS, RPC, Storage)**

## 1. Architecture Selection Rationale (Option A vs Option B)

Workspace inspection confirmed there is no existing Node.js/Express codebase, and the owner's latest Phase 1 specification lists **React, Vite, JavaScript, HTML, CSS, Tailwind CSS, Supabase, PostgreSQL**.

- **Selected for Phase 1 & 2 (Option A):** React + Vite SPA communicating with Supabase via `@supabase/supabase-js` using **only** `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` / `VITE_SUPABASE_ANON_KEY`. All security boundaries, authorization checks, server-authoritative pricing/tax/coupon validation, atomic stock/capacity locking, order status transitions, and audit logging are enforced server-side inside **Supabase PostgreSQL Row Level Security (RLS)** and **`SECURITY DEFINER` SQL functions**.
- **Route Separation:**
  - Customer Storefront: `/`, `/shop`, `/shop/:categorySlug`, `/product/:slug`, `/custom-cakes`, `/custom-enquiry`, `/cart`, `/checkout`, `/customer/login`, `/account`, `/track-order`, `/about`, `/contact`, `/faqs`, `/policies/*`.
  - Admin Panel (Strictly protected by `ProtectedAdminRoute`): `/admin/*` (plus backward-compatible aliases `/login`, `/dashboard`, `/products/add`, `/categories/add`, etc.).
- **Future Extensibility (Option B / Edge Functions in Phase 5):** When payment gateway webhooks (e.g., Razorpay HMAC verification), automated email providers, or WhatsApp API integrations are introduced in Phase 5, an Express.js service or Supabase Edge Functions can be added cleanly without changing the PostgreSQL schema.

## 2. Security Boundaries

1. **Zero Secret Exposure:** Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` exist in frontend configuration. No `service_role` key, database password, or payment secret is stored in frontend code.
2. **Identity Source:** Supabase `auth.users` is the sole authentication source. A database trigger (`handle_new_auth_user`) syncs new signups to `public.user_profiles` and assigns the `'customer'` role by default—never admin privileges.
3. **Authorization Enforcement:**
   - Non-recursive `SECURITY DEFINER` helper functions (`is_admin_user()`, `is_super_admin()`, `has_permission(text)`) with `SET search_path = public, auth` validate privileges in PostgreSQL RLS.
   - Users cannot self-assign or elevate roles (`user_roles` writes restricted to `super_admin`/`admin` via RLS).
   - Frontend `ProtectedAdminRoute` checks authentication & role/permission state for UX, while PostgreSQL RLS enforces the real security boundary.
4. **Storage Security:**
   - `product-media` & `brand-content`: public read, admin-only upload/update/delete.
   - `custom-cake-references` & `admin-private-docs`: private buckets, signed-URL access only for authorized admins or record owners.

## 3. Frontend Admin Application Structure (`src/`)

```text
src/
├── assets/                 # Butter & Bloom logo & local static icons
├── components/
│   ├── common/             # Button, Badge, Modal, ConfirmDialog, EmptyState, Pagination, Toast
│   ├── layout/             # AdminLayout, Sidebar, Topbar, ProtectedAdminRoute
│   ├── forms/              # FormField, Input, Select, Textarea, Toggle, ImageUploader
│   ├── tables/             # DataTable (responsive cards on mobile + sortable table on desktop)
│   └── dashboard/          # StatCard, SalesSummaryTable, BestSellersCard
├── context/                # AuthContext, ToastContext
├── hooks/                  # useAuth, usePermissions, useDebouncedValue
├── lib/                    # supabaseClient.js, formatters.js, validators.js
├── pages/
│   ├── auth/               # LoginPage, ForgotPasswordPage, UnauthorizedPage
│   ├── dashboard/          # DashboardPage
│   ├── products/           # ProductsPage, ProductFormModal, ProductDetailModal
│   ├── categories/         # CategoriesPage
│   ├── variants/           # VariantsPage (options, values, product assignments, variants)
│   ├── brand/              # BrandSettingsPage
│   ├── suppliers/          # SuppliersPage
│   ├── inventory/          # InventoryPage (stock levels & movement history)
│   ├── pricing/            # PricingPage
│   ├── taxes/              # TaxesPage (configurable, inactive until owner approves)
│   ├── coupons/            # CouponsPage (coupons + promotions)
│   ├── orders/             # OrdersPage, OrderDetailDrawer
│   ├── customers/          # CustomersPage
│   ├── staff/              # StaffPage (admin-side staff & permission matrix config)
│   ├── content/            # ContentPage (banners, story, FAQs, policies, gallery)
│   ├── shipping/           # ShippingPage (delivery areas, pickup locations, slots, holidays)
│   ├── settings/           # SettingsPage (business hours, currency, timezone, SEO)
│   ├── notifications/      # NotificationsPage (alert settings + admin notification feed)
│   └── activity/           # ActivityLogsPage (read-only audit log viewer)
├── services/               # Clean Supabase query/RPC modules per domain
└── styles/                 # tokens.css, index.css
```

## 4. Distinct Status Lifecycles

1. **Order Status:** `pending` → `accepted` / `rejected` → `processing` → `ready_for_pickup` / `out_for_delivery` → `completed` / `cancelled`
2. **Payment Status:** `unpaid` → `pending` → `paid` / `partially_paid` / `failed` → `refund_pending` / `partially_refunded` / `refunded`
3. **Fulfilment Status:** `unscheduled` → `scheduled` → `preparing` → `packed` → `ready_for_pickup` / `dispatched` → `delivered` / `picked_up` / `delivery_failed`
4. **Quotation Status:** `submitted` → `under_review` → `quoted` → `approved` / `declined` / `expired` → `converted_to_order`
