# Project Context — Butter & Bloom

> **Last Updated:** 2026-12-03  
> **Status:** Initial Inspection & Documentation Complete (Awaiting Phase 1 Approval)

## 1. Project Identity

- **Brand Name:** Butter & Bloom
- **Tagline (from Logo):** Bakery • Patisserie • Desserts
- **Business Model:** Single-brand, direct-to-customer (D2C) artisan bakery and patisserie retail platform (not a multi-vendor marketplace)
- **Initial Operating Location:** Udupi, Karnataka, India
- **Initial Fulfilment:** Local home delivery in selected Udupi areas and customer pickup from the bakery
- **Future Expansion:** Additional locations across Karnataka and India, subject to product suitability and delivery arrangements
- **Target Audience:** Individuals aged 18–45 (students, young professionals, families, couples, celebration organizers, gift buyers)

## 2. Project Objectives

Build a complete, scalable, secure, responsive bakery e-commerce and operations platform—not merely a static catalogue—providing:
1. A premium customer-facing shopping website preserving the Butter & Bloom visual identity.
2. A comprehensive administrator panel backed by real persisted data.
3. A dedicated staff panel with role-based permissions (`manager`, `order_handler`, `delivery_staff`) and audit logging.
4. Custom cake configuration (with indicative server-validated estimates) and a separate custom cake enquiry & quotation workflow.
5. Advance order scheduling, delivery/pickup time slots, holidays/unavailable dates, and daily baking capacity controls.
6. Secure Indian payment gateway integration (provider TBD, e.g., Razorpay) with webhook/signature verification and configurable offline methods.
7. Configurable tax/GST architecture, business settings, reports, and operational management.

## 3. Product Categories & Subcategories

From `ref/PROJECT_OVERVIEW.md` Section 3.2:

| Main Category | Subcategories |
|---|---|
| Custom Cakes | Personalized Cakes; Photo Cakes; Theme Cakes; Floral Cakes |
| Birthday Cakes | Kids' Birthday Cakes; Minimalist Birthday Cakes; Chocolate Birthday Cakes |
| Wedding & Celebration Cakes | Wedding Cakes; Anniversary Cakes; Engagement Cakes; Baby Shower Cakes |
| Cupcakes & Mini Cakes | Classic Cupcakes; Customized Cupcakes; Bento Cakes; Mini Celebration Cakes |
| Bakery Treats | Brownies; Cookies; Macarons; Pastries |
| Gift Boxes | Dessert Gift Boxes; Cupcake Boxes; Custom Celebration Hampers |

**Order & Product Types:**
- Ready-made products (ready-to-order with stock/availability)
- Made-to-order cakes (prepared after order, subject to advance notice and capacity)
- Customized cakes (configured with selectable sizes, weights, flavors, fillings, frosting, colors, designs, personal message, reference images)
- Custom quotation requests (complex bespoke designs reviewed by bakery for custom pricing)
- Gift orders (recipient details, gift messages, packaging options)

## 4. Customer Features

- **Accounts & Guest Checkout:** Registration, login, profile & address management, order history/details, wishlist, quotation history, plus guest checkout.
- **Product Discovery:** Category/subcategory pages, search, filters (price, flavor, occasion, product type, availability), sorting (popularity, price, newest), featured/best-seller/seasonal collections, related products, recently viewed products.
- **Product Detail Page:** Multi-angle gallery, descriptions, pricing, configurable variants/options, ingredients & allergens (when supplied), preparation lead time, earliest fulfilment info, delivery/pickup info, genuine reviews (when available).
- **Custom Cake Builder:** Size, weight, flavor, filling, frosting, colors, design preferences, personal message, special instructions, reference image upload, server-validated estimated pricing clearly labeled as indicative.
- **Custom Cake Enquiry / Quotation:** Separate enquiry form with requirements and reference images; review/approve/decline issued quotations; convert approved quotations into order/payment workflow.
- **Cart & Checkout:** Add/update/remove items, display customization summary, coupon application, itemized breakdown (subtotal, customization charges, delivery fee, discounts, taxes when configured), delivery vs pickup selection, date & available time-slot selection, delivery instructions, gift message, payment selection.
- **Order Tracking & Communication:** Confirmation, distinct order/payment/fulfilment statuses, cancellation/modification request workflow per policy, WhatsApp contact link, email/notification updates.

## 5. Admin Features

- **Authentication & Security:** Protected admin routes, session management, server-side authorization.
- **Dashboard:** Real database metrics—total revenue, total/pending/completed/cancelled orders, daily/weekly/monthly sales, best-selling products, recent orders.
- **Product & Customization Management:** CRUD + archive products, multi-image uploads, categories/subcategories, ready-made vs made-to-order flags, configurable cake options (sizes, weights, flavors, fillings, frostings, colors, designs, personalization, charges, lead times).
- **Order & Quotation Management:** Full order lifecycle workflow, reference image viewing, internal notes, accept/reject, status updates, delivery staff assignment, cancellation/refund handling; dedicated custom quotation review, pricing, validity, sending, and conversion.
- **Pricing, Promotions & Content:** Delivery fees, free-delivery rules, discount coupons, seasonal offers; CMS for homepage banners, About Us, gallery, FAQs, policies, contact details, featured collections.
- **Customers, Payments, Reports & Settings:** Customer profiles/order history/reviews, payment transactions, pending payments, refunds, sales/order reports & exports, business hours, Udupi delivery areas, pickup location, min order values, lead times, advance booking, daily capacity, holidays/unavailable dates.

## 6. Staff Features & Roles

- **Roles:** `admin` (full access), `manager` (operational oversight & reports per permissions), `order_handler` (order processing, custom cake request review, preparation status updates), `delivery_staff` (assigned deliveries, permitted contact/address details, delivery status updates).
- **Controls:** Configurable permission matrix, restricted PII/financial access, server-enforced RBAC, audit logging of important admin/staff actions.

## 7. Technical Stack & Architecture

- **Frontend:** React + Vite (proposed: TypeScript + CSS Design Tokens / CSS Modules — pending confirmation)
- **Backend:** Node.js + Express.js (REST API)
- **Database, Auth & Storage:** Supabase (PostgreSQL with RLS, Supabase Auth, Supabase Storage)
- **Version Control & Hosting:** Git + GitHub; hosting provider TBD (Vercel frontend + suitable Node host or serverless adapter for Express, subject to confirmation)

## 8. Design Direction

Primary specification: `ref/DESIGN.md` ("Romantic Minimalism + Modern Patisserie + Premium Editorial E-commerce").
- **Core Palette:** `brand-blush` (`#D6A2A2`), `brand-rose` (`#C98287`), `brand-deep-rose` (`#A85F68`), `brand-ivory` (`#F3EEE8`), `brand-warm-white` (`#FAF7F3`), `brand-taupe` (`#B99A88`), `brand-cocoa` (`#65483F`), `brand-ink` (`#292321`), `brand-muted` (`#786E69`), `brand-border` (`#E6DCD5`).
- **Typography:** Display serif/script (`Cormorant Garamond` + optional `Dancing Script` accents) paired with clean sans-serif (`DM Sans`).
- **Brand Asset:** `ref/Butter & Bloom Patisserie Logo.png` (cake stand with pink drip cake, roses, macarons, dark cocoa script "Butter & Bloom", subtitle "BAKERY • PATISSERIE • DESSERTS", blush bow divider).

## 9. Integrations (Pending Provider Confirmation)

- **Payment Gateway:** Indian gateway (e.g., Razorpay) for UPI, cards, net banking, wallets + configurable COD / Pay-on-Pickup.
- **Email Provider:** TBD (e.g., Resend / SMTP).
- **WhatsApp:** Direct contact link initially; automated messaging only after provider configuration.
- **Analytics & Maps:** TBD.

## 10. Known Constraints & Deferred Scope

- No invented business data, hardcoded metrics, fake reviews, or guessed GST/tax rules.
- `git` CLI is currently not installed on the local environment.
- `ref/reference-assets/` directory is missing; only `ref/Butter & Bloom Patisserie Logo.png` is present.
- **Future/Deferred Enhancements (not initial launch blockers):** Loyalty/referral program rules, advanced visual cake preview, automated WhatsApp API, ingredient-level inventory, multi-location management, mobile app APIs.

## 11. Reference Document Paths

- `ref/DESIGN.md` — Primary visual design specification
- `ref/PROJECT_OVERVIEW.md` — Primary business & functional requirements baseline
- `ref/Butter & Bloom Patisserie Logo.png` — Official brand logo artwork
