# Development Log — Butter & Bloom

---

## 2026-12-03 — Phase 0: Inspection & `.ai` Initialization
- Inspected workspace root, `ref/DESIGN.md`, `ref/PROJECT_OVERVIEW.md`, and `ref/Butter & Bloom Patisserie Logo.png`.
- Created `.ai/` directory with all 13 documentation files.

## 2026-12-03 — Phase 1 Database Preparation
- Authored consolidated `database_setup.sql` (Sections 01–43) with normalized bakery schema, RLS policies, `SECURITY DEFINER` helpers, atomic stock/order/dashboard RPCs, storage buckets, and approved initial seeds.
- Updated `.ai/DECISIONS.md` and `.ai/ARCHITECTURE.md` to confirm React + Vite + JavaScript + Tailwind CSS + Supabase (Option A).

## 2026-12-04 — Phase 1 Complete Admin Panel Implementation
- Replaced starter placeholder `src/App.jsx` (which previously displayed static empty states and `alert()` placeholders for Categories/Products) with a full modular React + Vite + Tailwind CSS v4 Admin Panel connected directly to Supabase.
- Implemented all 18+ Admin Modules across `src/pages/`, `src/services/`, `src/components/`, `src/context/`, and `src/lib/`.
- Resolved Windows `&` directory-name issue with `.bin\vite.cmd` by updating `package.json` scripts to execute `node node_modules/vite/bin/vite.js`.
- Verified Supabase schema presence (`categories`, `products`, `get_admin_dashboard_summary`, `get_admin_dashboard_reports` confirmed live on user's Supabase instance).
- Verified `npm run build` succeeds cleanly in 2.64s and created `README.md`.

## 2026-12-04 — Phase 2: Customer Website Implementation
- Audited Phase 1 workspace and live Supabase project (`29` categories, `1` product, `1` brand_settings; identified missing customer tables & RPCs).
- Authored additive `database_customer_upgrade.sql` (`cart_items`, `wishlists`, `reviews`, `newsletter_subscribers`, customer RLS, `submit_product_review`, `get_public_store_config`, `preview_cart_pricing`, `validate_coupon_code`, `get_date_availability`, `place_customer_order`, `submit_custom_cake_request`, `track_order_by_number_and_phone`, `request_order_cancellation`, `respond_to_quotation`).
- Extended `AuthContext.jsx` for customer registration, login, profile updates, and strict admin route isolation.
- Added `CartContext.jsx` and `WishlistContext.jsx` with guest `localStorage` persistence, login merge, and server pricing revalidation.
- Built storefront layout (`StorefrontLayout.jsx`), `ProductCard.jsx`, `QuickViewModal.jsx`, and all 11 storefront pages under `src/pages/storefront/`, plus `storefrontService.js` and `customerPortalService.js`.
- Verified `npm run build` succeeds cleanly (`vite v6.4.6` built `dist/` in 3.88s) and secret scan passed.

## 2026-12-07 — Staff & Role Management Fixes (`StaffPage.jsx`, `staffService.js`, `database_setup.sql`)
- Fixed display of redundant `Customer` role badge on `super_admin` / staff accounts and added `Staff & Admins Only` vs `All Registered Accounts` filter + search bar.
- Added `Add Staff Member` modal (`createStaffAccount` via ephemeral non-persisting Supabase client + admin RLS profile/role update) so Admins can create Manager, Order Handler, Delivery Staff, or Admin accounts without leaving the panel or losing their session.
- Added self-lockout safeguards preventing admins from deactivating their own account or removing their own active `super_admin`/`admin` role, plus `try/catch` error handling around role removal.
- Updated `bootstrap_super_admin` in `database_setup.sql` to clean up default `'customer'` role upon Super Admin promotion.
