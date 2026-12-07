# Database Schema — Butter & Bloom (Supabase PostgreSQL)

> **Last Updated:** 2026-12-04  
> **Canonical Setup File:** [`database_setup.sql`](../database_setup.sql) (43 numbered sections — **Installed**)  
> **Phase 2 Customer Upgrade File:** [`database_customer_upgrade.sql`](../database_customer_upgrade.sql) (Additive — **Prepared, awaiting owner SQL Editor execution**)  
> **Installation Status:** Phase 1 verified live (`29` categories, `1` product, `1` brand_settings); Phase 2 customer tables/RPCs (`cart_items`, `wishlists`, `reviews`, `newsletter_subscribers`, `get_public_store_config`, `preview_cart_pricing`, `place_customer_order`, etc.) pending execution of `database_customer_upgrade.sql`.

## 1. Tables by Domain

- **Auth, Profiles & RBAC:** `user_profiles`, `roles`, `permissions`, `role_permissions`, `user_roles`
- **Single-Brand Identity:** `brand_settings` (`singleton_key = 'butter_and_bloom'`)
- **Catalogue & Customization:** `categories` (parent/subcategories), `collections`, `product_collections`, `products`, `product_images`, `product_options`, `product_option_values`, `product_option_assignments`, `product_assigned_option_values`, `product_variants`
- **Suppliers & Inventory:** `suppliers` (directory only), `product_inventory` (partial unique indexes per product/variant, `CHECK >= 0`), `stock_movements`
- **Pricing, Taxes & Promotions:** `product_price_rules`, `tax_categories`, `tax_configurations` (CGST/SGST/IGST, `is_active = FALSE` & `owner_approved = FALSE` by default), `coupons`, `promotions`
- **Customers & Fulfilment:** `customers`, `customer_addresses`, `delivery_areas`, `time_slots`, `pickup_locations`, `holidays_and_unavailable_dates`, `daily_baking_capacity`
- **Orders & Quotations:** `orders` (immutable snapshots; separate `order_status`, `payment_status`, `fulfilment_status`), `order_items`, `order_status_history`, `order_cancellation_requests`, `custom_cake_requests`, `quotations`, `quotation_items`
- **Payments & Refunds (Schema Ready Only):** `payment_records`, `refund_records`
- **CMS, Settings, Alerts & Audit:** `website_content`, `business_settings`, `notification_settings`, `admin_notifications`, `activity_logs` (append-only)

## 2. Functions & Triggers

- **Triggers:** `set_updated_at()` on 29 mutable tables; `on_auth_user_created` (`handle_new_auth_user()`) on `auth.users` assigning strictly `'customer'` role by default.
- **Auth Helpers (`SECURITY DEFINER`, `SET search_path = public, auth`):** `is_super_admin()`, `is_admin_user()`, `has_permission(text)`, `bootstrap_super_admin(email)` (SQL Editor only).
- **Business RPCs:** `adjust_product_stock(...)`, `update_order_status_secure(...)`, `record_activity_log(...)`, `get_admin_dashboard_summary(...)`, `get_admin_dashboard_reports(...)`.

## 3. Storage Buckets & RLS

- `product-media` (public read, admin-only write/delete, 5MB, JPEG/PNG/WebP/AVIF)
- `brand-content` (public read, admin-only write/delete, 5MB, JPEG/PNG/WebP/AVIF/SVG)
- `custom-cake-references` (private, owner folder or admin only, 5MB)
- `admin-private-docs` (private, admin only, 10MB)

## 4. Seed Data Applied

- 6 system roles (`super_admin`, `admin`, `manager`, `order_handler`, `delivery_staff`, `customer`) + 19 permission definitions (granted only to `super_admin` and `admin`).
- Butter & Bloom `brand_settings` record, 6 main categories + 22 approved subcategories, `business_settings` placeholder (`IN`, `INR`, `Asia/Kolkata`, offline payments `FALSE`, GST `undecided`), 5 notification event definitions.
- Zero fake products, orders, customers, suppliers, or GST rates.
