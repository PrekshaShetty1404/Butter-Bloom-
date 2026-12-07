# Butter & Bloom — Admin Panel & Database (Phase 1)

> **Brand:** Butter & Bloom (`Bakery • Patisserie • Desserts`)  
> **Location:** Udupi, Karnataka, India  
> **Phase:** Phase 1 — Complete Admin Panel & Supabase Database Setup  

---

## 1. Technology Stack

- **Frontend:** React 19, Vite 6, JavaScript (ESM), HTML5, CSS3, Tailwind CSS v4 (`@tailwindcss/vite`)
- **Backend / Data Layer:** Supabase (`@supabase/supabase-js`) — PostgreSQL, Supabase Auth, Row Level Security (RLS), `SECURITY DEFINER` SQL RPCs, and Supabase Storage
- **Design System:** Mapped directly from [ref/DESIGN.md](ref/DESIGN.md) (`src/styles/tokens.css`)

---

## 2. Local Development Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure public frontend environment variables:**
   Copy `.env.example` to `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-or-anon-key
   ```
   > **Security Notice:** Never put `SUPABASE_SERVICE_ROLE_KEY`, database passwords, or private API secrets in `.env` or any frontend file. `.env` is excluded by `.gitignore`.
3. **Start the development server:**
   ```bash
   npm run dev
   ```
4. **Build for production:**
   ```bash
   npm run build
   ```

---

## 3. Manual Supabase Database Setup & Verification Guide

All PostgreSQL tables, constraints, indexes, triggers, helper functions, atomic RPCs, RLS policies, storage buckets, storage policies, initial configuration seeds, and verification queries are consolidated into **one canonical file**: [`database_setup.sql`](database_setup.sql).

### Part A — Execute `database_setup.sql` (SQL Editor)
1. Open your **Supabase Dashboard** and select your project.
2. Navigate to **SQL Editor** in the left sidebar and click **New query**.
3. Open [`database_setup.sql`](database_setup.sql) from the project root and copy the **entire contents** (Sections 01–43).
4. Paste the SQL into the Supabase SQL Editor.
5. Review the script, then click **Run** (Execute).
6. Inspect the results pane and confirm there are **zero SQL errors**.
7. Run or review the **Section 43 Verification Queries** at the bottom of `database_setup.sql` to verify:
   - **43.1 Tables:** All 35+ public application tables exist.
   - **43.2 Foreign Keys:** All relational constraints are registered.
   - **43.3 Indexes:** Performance and unique partial indexes exist.
   - **43.4 RLS Status:** `rowsecurity = true` for **every** table in `public`.
   - **43.5 Policies:** Explicit deny-by-default policies exist on `public` and `storage.objects`.
   - **43.6 Functions:** `is_super_admin`, `is_admin_user`, `has_permission`, `adjust_product_stock`, `update_order_status_secure`, `record_activity_log`, `get_admin_dashboard_summary`, `get_admin_dashboard_reports`, `handle_new_auth_user`, `bootstrap_super_admin`.
   - **43.7 Triggers:** `on_auth_user_created` on `auth.users` and `trg_*_updated_at` on mutable tables.
   - **43.8 Storage Buckets:** `product-media` (public), `brand-content` (public), `custom-cake-references` (private), `admin-private-docs` (private).
   - **43.9 Seed Configuration Counts:** `roles` (6), `permissions` (19), `brand_settings` (1), `categories` (6 main + 22 subcategories), `business_settings` (1), `notification_settings` (5).

> *Note:* If any verification query returns `0` rows, re-check the corresponding numbered section in `database_setup.sql` and confirm that section executed without rollback.

### Part B — Create & Bootstrap the First Super Administrator
Public administrator self-registration is intentionally disabled. New signups default strictly to `customer`.

1. In **Supabase Dashboard → Authentication → Users**, click **Add user → Create new user**.
2. Enter your owner administrator email and a strong password, check **Auto Confirm User**, and create the user.
3. Return to **Supabase SQL Editor** and execute:
   ```sql
   SELECT public.bootstrap_super_admin('your-admin-email@domain.com');
   ```
4. Sign in at `/login` in the Butter & Bloom Admin Panel using that email and password.

### Part C — Manual Supabase Dashboard Configuration (Cannot Be Done via SQL)
1. **Authentication → URL Configuration:**
   - Set **Site URL** to your local dev URL (e.g., `http://localhost:5173`) or production admin domain.
   - Add **Redirect URLs** including `http://localhost:5173/reset-password` (and production `/reset-password`) so password recovery links work.
2. **Authentication → Providers → Email:**
   - Ensure Email provider is enabled. Disable public signups if desired until Phase 3 customer storefront launch.
3. **Storage → Buckets:**
   - Confirm `product-media` and `brand-content` are marked **Public** (for catalogue/CMS reads), while `custom-cake-references` and `admin-private-docs` remain **Private**.

### Part D — Phase 2 Customer Website Upgrade (`database_customer_upgrade.sql`)
After running `database_setup.sql`, run [`database_customer_upgrade.sql`](database_customer_upgrade.sql) in **Supabase SQL Editor → New query** to enable:
- Persistent authenticated carts (`cart_items`), wishlists (`wishlists`), verified reviews (`reviews`), and newsletter subscriptions (`newsletter_subscribers`).
- Server-authoritative cart pricing, promotional rules, coupon validation, and GST preview (`preview_cart_pricing`, `validate_coupon_code`).
- Atomic server-validated checkout & capacity locking (`place_customer_order`), custom cake enquiries (`submit_custom_cake_request`), order tracking (`track_order_by_number_and_phone`), cancellation requests (`request_order_cancellation`), and quotation approval (`respond_to_quotation`).

---

## 4. Phase 1 & Phase 2 Scope Boundaries

Included in Phase 1:
- Admin Authentication & Protected Routes
- Real-Data Dashboard & Sales Reports
- Categories, Subcategories & Collections
- Products & Multi-Image Management (`product-media`)
- Bakery Customization Options & Product Variants
- Single-Brand Settings (`Butter & Bloom`)
- Supplier Directory (basic directory only)
- Product-Level Inventory & Stock Movement History
- Pricing & Promotional Rules
- Configurable GST / Tax Setup (inactive until owner approval)
- Coupons & Promotional Campaigns
- Orders & Custom Cake Requests Management
- Customer Directory & Account Status
- Admin-Side Staff Accounts & Configurable Permission Matrix
- Banners & Website Content (CMS)
- Udupi Shipping, Pickup, Time Slots, Holidays & Daily Capacity Overrides
- Website & Business Settings
- Admin Notifications & Immutable Activity Logs

Excluded from Phase 1 (scheduled for Phases 2–5):
- Customer-facing storefront & cart/checkout
- Separate Staff Panel portal
- Live payment gateway (Razorpay) or automated Email/WhatsApp sending
