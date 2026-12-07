# Development Rules & Engineering Standards

> **Last Updated:** 2026-12-03

## 1. Documentation & Continuity Rules (Mandatory)
1. Read `.ai/CURRENT_STATE.md` and relevant `.ai/*` documents before starting any task.
2. Never start a dependent feature before its database schema and backend API exist and are verified.
3. Update relevant `.ai/` files whenever files, schemas, APIs, decisions, bugs, or tests change.
4. Always update `.ai/CURRENT_STATE.md` before ending any session.
5. Never claim a file, feature, or test is complete unless actually implemented, saved, and verified.
6. Pause at the end of each major development phase with a Phase Completion Report for review/approval.

## 2. Business Data Integrity Rules
1. Never invent missing business information (pickup address, delivery fees, GST rates, operating hours, product prices, or policies).
2. Never hardcode fake dashboard statistics, fake customer reviews, or unverified counts.
3. Keep order status, payment status, fulfilment status, and quotation status strictly separate.
4. Clearly distinguish indicative Custom Cake Builder estimates from confirmed bespoke quotations.
5. Never mark an order paid based solely on a frontend callback—always verify via server-side gateway signature/webhook.
6. Never claim an email or WhatsApp notification succeeded without provider confirmation.

## 3. Architecture & Security Rules
1. Strict 3-tier separation: Frontend (`frontend/`), Backend (`backend/`), Database/Auth/Storage (`supabase/`).
2. Never expose `SUPABASE_SERVICE_ROLE_KEY`, payment secrets, webhook secrets, or private keys in frontend code or Git commits.
3. Validate all prices, discounts, delivery fees, taxes, customization surcharges, dates, time slots, and capacity limits on the backend.
4. Enforce authentication and granular RBAC on every protected Express route and reinforce with Supabase RLS policies.
5. Store customer-uploaded cake reference images in a private storage bucket; serve only via authenticated signed URLs to authorized roles/owners.
6. Validate all incoming requests (Zod/schema validation) and file uploads (MIME type, extension, byte size).
7. Record sensitive admin/staff actions (status overrides, quotations, refunds, role/permission edits, settings changes) in `audit_logs`.

## 4. Code Quality & UI/UX Rules
1. Follow `ref/DESIGN.md` tokens (`tokens.css`) and WCAG 2.2 AA contrast guidelines (minimum 4.5:1 normal text, 3:1 large text/UI).
2. Design mobile-first (320px+) with >= 44px touch targets, visible labels, keyboard accessibility, and `prefers-reduced-motion` support.
3. Provide explicit loading, empty, success, and error states for every async interaction; prevent duplicate form submissions.
4. Keep components modular, reusable, and free of duplicated API or business logic.
5. Use database migration files in `supabase/migrations/` for all schema changes.
