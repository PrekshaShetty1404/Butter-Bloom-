# Testing Strategy & Verification Log

> **Last Updated:** 2026-12-04

## Executed Verification Log

| Test ID | Date | Scope | Expected | Actual | Status |
|---|---|---|---|---|---|
| T0-01 | 2026-12-03 | Toolchain (`node -v`, `npm -v`, `git --version`) | Node, npm, git present | Node `v24.12.0`, npm `11.6.2`; `git` missing on PATH | Partial |
| T1-01 | 2026-12-04 | Supabase table check (`categories`, `products`) | Status 200; approved categories seeded | `categories` returned seeded rows (`Custom Cakes`, `Birthday Cakes`, etc.); `products` returned `[]`, HTTP 200 | Pass |
| T1-02 | 2026-12-04 | Supabase RPC security (`get_admin_dashboard_summary`, `get_admin_dashboard_reports`) as `anon` | Unauthenticated execution denied | `permission denied for function ...` | Pass |
| T1-03 | 2026-12-04 | Vite Production Build (`npm run build`) | Zero compilation/bundling errors | `vite v6.4.6` built `dist/` in 2.64s (exit code 0) | Pass |
| T1-04 | 2026-12-04 | Frontend secret scan (`src/`) | Zero `service_role`, `sb_secret`, or JWT secrets | Zero matches found | Pass |
| T2-01 | 2026-12-04 | Live Supabase Phase 2 audit (`wishlists`, `reviews`, `newsletter_subscribers`, `get_public_store_config`) | Detect missing Phase 2 SQL objects | Returned 404 / not in schema cache (expected prior to running `database_customer_upgrade.sql`) | Verified |
| T2-02 | 2026-12-04 | Phase 1+2 Vite Production Build (`npm run build`) | Zero compilation/bundling errors | `vite v6.4.6` built `dist/` in 3.88s (exit code 0) | Pass |
| T2-03 | 2026-12-04 | Phase 2 frontend secret scan (`src/`) | Zero `service_role` or private secrets | Zero matches found | Pass |

## Pending Owner Browser UAT Checklist (After Running `database_customer_upgrade.sql`)
- [ ] Run `database_customer_upgrade.sql` in Supabase SQL Editor and confirm zero SQL errors.
- [ ] Verify Homepage (`/`), Shop (`/shop`), and Product Detail (`/product/:slug`) load live Supabase categories & products.
- [ ] Register/sign in as a Customer (`/customer/login`), test guest-to-login Cart & Wishlist merge, Address CRUD (`/account`), and Verified Review submission.
- [ ] Configure at least one Udupi delivery area / pickup location / time slot in Admin (`/admin/shipping`), then test Cart coupon validation (`/cart`), Checkout scheduling & atomic order placement (`/checkout`), and Order Tracking (`/track-order`).
- [ ] Verify a signed-in customer cannot access `/admin/dashboard` (redirected to `/unauthorized`).
- [ ] Verify mobile, tablet, and desktop responsive layouts.

## Pending Owner Browser UAT Checklist (Authenticated Admin Session)

- [ ] Sign in at `/login` as Super Admin (`prekshashetty1404@gmail.com`) and verify redirect to `/dashboard`.
- [ ] Verify `/dashboard` renders live counts (`0` orders, `28` categories/subcategories, `0` products) with zero hardcoded `—` values.
- [ ] Create/edit/delete a test Category or Subcategory in `/categories` and confirm persistence across page reload.
- [ ] Create a Product in `/products/add` with multiple images uploaded to `product-media`, set primary image, edit alt text, and archive/restore.
- [ ] Adjust stock in `/inventory` (verify negative stock fails cleanly and `stock_movements` logs the entry).
- [ ] Verify `activity_logs` records all admin actions and cannot be edited/deleted.
- [ ] Verify mobile drawer, tablet, and desktop responsive layouts (320px, 768px, 1280px).
