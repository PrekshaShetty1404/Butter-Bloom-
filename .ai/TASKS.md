# Project Tasks by Development Phase

> **Last Updated:** 2026-12-04  
> **Status Legend:** `Pending` | `In Progress` | `Blocked` | `Done`

---

## Phase 1 — Complete Admin Panel and Database Setup

| ID | Task Name | Status | Notes |
|---|---|---|---|
| P1-01 | Confirm Stack Decisions (JS + Tailwind + Option A) | Done | Documented in `DECISIONS.md` & `ARCHITECTURE.md` |
| P1-02 | Consolidated `database_setup.sql` (43 sections) | Done | Prepared and verified live on owner's Supabase project |
| P1-03 | Repo Hygiene (`.gitignore`, `.env.example`, `README.md`) | Done | Git repo init blocked locally by missing `git` CLI |
| P1-04 | Admin Foundation (`tokens.css`, Tailwind, `AuthContext`, Layout, UI) | Done | Built & verified in `npm run build` |
| P1-05 | Auth & Protected Routes | Done | `LoginPage`, `ForgotPasswordPage`, `ResetPasswordPage`, `UnauthorizedPage` |
| P1-06 | Dashboard & Sales Reports | Done | Live RPCs `get_admin_dashboard_summary` & `get_admin_dashboard_reports` |
| P1-07 | Categories, Subcategories & Collections | Done | Connected to `categories` & `collections` + `brand-content` upload |
| P1-08 | Products & Multi-Image Storage | Done | Connected to `products`, `product_images`, `product-media` bucket |
| P1-09 | Variants & Bakery Customization | Done | `product_options`, `product_option_values`, assignments & `product_variants` |
| P1-10 | Brand Settings, Suppliers, Inventory, Pricing | Done | Single-brand, supplier directory, atomic `adjust_product_stock`, price rules |
| P1-11 | Taxes (GST), Coupons & Promotions | Done | Configurable GST (inactive until approved), coupons & promotions |
| P1-12 | Orders, Custom Requests, Customers, Staff Matrix | Done | Separate statuses, signed ref URLs, customers, staff roles & permissions |
| P1-13 | Content CMS, Shipping/Pickup, Settings, Alerts, Audit Logs | Done | Connected to `website_content`, shipping/slots/holidays, `business_settings`, logs |
| P1-14 | Build Verification & `.ai/` Sync | Done | `npm run build` passed; secret scan clean; awaiting owner browser UAT |

---

## Future Phases (Awaiting Phase 1 Owner Approval)

- **Phase 2 / 3 — Customer Website:** Storefront homepage, catalogue filters, PDP, Custom Cake Builder, Custom Cake Enquiry, Cart, Checkout, Order Tracking.
- **Phase 4 — Staff Panel:** Dedicated views for `manager`, `order_handler`, `delivery_staff` per finalized permission matrix.
- **Phase 5 — Payments, GST Activation, Fulfilment & Notifications:** Confirmed payment gateway (e.g., Razorpay webhooks), GST/invoices, automated email/WhatsApp.
- **Phase 6 — Testing, Security, Performance, SEO & Production Deployment.**
