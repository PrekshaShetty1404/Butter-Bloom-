# Architectural & Business Decisions Log

> **Last Updated:** 2026-12-03

---

## Technical Decisions (Phase 1 Confirmed Stack)

### DEC-001: Frontend Language — JavaScript (Supersedes Phase 0 TypeScript Proposal)
- **Decision:** Use **JavaScript** (ESM) with React and Vite for the frontend application.
- **Reason:** Owner's explicit Phase 1 preference specifies React, Vite, JavaScript, HTML, CSS, Tailwind CSS, Supabase, PostgreSQL.
- **Alternatives Considered:** TypeScript (proposed during Phase 0; superseded by owner's Phase 1 stack specification).
- **Impact:** Clean `.jsx`/`.js` codebase with JSDoc comments where helpful and schema/form validation utilities.
- **Date:** 2026-12-03
- **Status:** Accepted

### DEC-002: Styling Architecture — Tailwind CSS + Design Tokens
- **Decision:** Use **Tailwind CSS** paired with CSS custom properties (`src/styles/tokens.css`) mapped directly to `ref/DESIGN.md` tokens (`brand-blush`, `brand-rose`, `brand-deep-rose`, `brand-ivory`, `brand-warm-white`, `brand-taupe`, `brand-cocoa`, `brand-ink`, `brand-muted`, `brand-border`).
- **Reason:** Matches owner's Phase 1 preference for Tailwind CSS + CSS while guaranteeing strict adherence to `ref/DESIGN.md`.
- **Impact:** Consistent patisserie palette, typography (`Cormorant Garamond` + `DM Sans`), spacing, borders, and WCAG AA contrast across all admin modules.
- **Date:** 2026-12-03
- **Status:** Accepted

### DEC-006: Backend Architecture — Option A (React/Vite + Supabase RLS/RPC/Storage) vs Option B (Express)
- **Decision:** Select **Option A** for Phase 1: React + Vite frontend communicating securely with Supabase (PostgreSQL + RLS + `SECURITY DEFINER` SQL RPC functions + Supabase Auth + Supabase Storage). Defer evaluating an Express.js service (Option B) or Supabase Edge Functions until Phase 5 (when payment gateway webhooks, Razorpay signature verification, and external email/WhatsApp providers are introduced).
- **Reason:** Inspection confirmed no existing Express backend exists in the workspace, and the owner's latest Phase 1 specification explicitly requests React, Vite, JavaScript, Tailwind CSS, Supabase, and PostgreSQL. Option A avoids introducing an unnecessary second server layer during Phase 1 while still enforcing all authorization, stock integrity, and audit rules inside PostgreSQL RLS and atomic RPC functions.
- **Alternatives Considered:** Option B (Node.js + Express middleware immediately in Phase 1).
- **Impact:** Zero service-role secrets on the client; all admin enforcement lives in PostgreSQL RLS + helper functions (`is_admin_user()`, `has_permission()`, `adjust_product_stock()`, `update_order_status_secure()`). An Express or Edge Function layer can be added cleanly in Phase 5 without refactoring the database schema.
- **Date:** 2026-12-03
- **Status:** Recommended & Selected for Phase 1 (Owner review requested in Phase 1 Report)

### DEC-007: Canonical Consolidated SQL File
- **Decision:** Maintain a single canonical database setup file `database_setup.sql` in the project root (`c:\Butter & Bloom\database_setup.sql`) organized into 43 dependency-ordered sections.
- **Reason:** Required by Phase 1 specification Section 24 for safe manual execution by the owner in Supabase SQL Editor.
- **Impact:** No disconnected SQL setup scripts; all schema, RLS, storage buckets, functions, triggers, and verification queries reside in one auditable script.
- **Date:** 2026-12-03
- **Status:** Accepted

---

## Reference Document Conflicts & Resolutions

### DEC-004: Custom Cake Builder Direct Checkout vs Custom Quotation Workflow
- **Conflict Identified:**
  - `ref/PROJECT_OVERVIEW.md` supports both configurable custom cakes (with estimated prices) AND custom quotation requests, noting the business must decide which customization combinations can be ordered directly vs require approval.
  - `ref/DESIGN.md` cautions against implying instant checkout when quotes are required.
- **Resolution:** Database schema supports both `customizable` products (with `requires_quote` flags on option assignments) and dedicated `custom_cake_requests` + `quotations` + `quotation_items` tables.
- **Date:** 2026-12-03
- **Status:** Preserved Original Requirements (Final checkout vs quote thresholds remain open)

### DEC-005: Phasing Alignment
- **Resolution:** Execute Phase 1 strictly as **Complete Admin Panel & Database Setup** (without premature customer website, staff portal, or payment gateway implementation), while ensuring the normalized PostgreSQL schema supports all future phases cleanly.
- **Date:** 2026-12-03
- **Status:** Accepted

---

## Unresolved Business Decisions (Pending Owner Confirmation)

*Never invented or hardcoded; UI/DB modules expose safe defaults and configuration flags.*

### Staff Permissions & Roles
1. Exact permission matrix for `manager`, `order_handler`, and `delivery_staff` (which modules each role can view/edit, whether they can view customer PII, adjust stock, issue quotations, or view revenue reports). Currently, `roles` and `permissions` are seeded with definitions, and `super_admin` / `admin` have full administrative rights while non-admin staff roles start with minimal/no unrestricted permissions until configured by the owner.

### Operations, Fulfilment & Policies (Udupi Launch)
2. Exact bakery pickup address, public phone number, email, and social media URLs.
3. Exact serviceable Udupi localities / pincodes and delivery charge / free-delivery threshold rules.
4. Operating days, business hours, delivery/pickup time slots, minimum advance notice, and daily baking capacity limit & measurement mode.
5. Minimum order values, cancellation/modification/refund cut-off rules, and custom cake deposit vs full payment policy.

### Catalogue, Customization & Suppliers
6. Real product catalogue, prices, SKUs, sizes, weights, flavors, fillings, frostings, colors, and real supplier directory entries.
7. Real product photography and `ref/reference-assets/` campaign images.

### Payments, GST & Integrations
8. Confirmed Indian payment gateway (e.g., Razorpay), COD enablement, and Pay-on-Pickup enablement (both offline methods default to `false`).
9. GST registration status, HSN/SAC codes, CGST/SGST/IGST rates, tax-inclusive vs exclusive pricing, invoice numbering, PDF invoice & credit note requirements. (Tax configuration is disabled/unapproved by default in `tax_configurations` and `business_settings`).
10. Default display currency confirmation (`INR` proposed default) and Indian timezone (`Asia/Kolkata` proposed default).
11. Email delivery provider, WhatsApp integration mode (link vs automated API), hosting provider, and analytics provider.
