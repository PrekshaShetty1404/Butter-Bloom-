# Deployment & Operations Runbook

> **Last Updated:** 2026-12-04  
> **Status:** Local Phase 1 Build Verified (`dist/` builds cleanly); Production Hosting Pending Owner Selection

## 1. Repository & Branch Strategy

- **Git Status:** `.gitignore` configured to ignore `node_modules/`, `dist/`, `.env*`. Git initialization pending Git for Windows installation on local host.

## 2. Hosting Architecture (Phase 1 Option A)

- **Frontend (`dist/`):** Static React + Vite SPA — compatible with **Vercel**, **Netlify**, or **Cloudflare Pages** (SPA rewrite to `/index.html`).
- **Database, Auth & Storage:** **Supabase** managed project (already provisioned and initialized with `database_setup.sql`).

## 3. Environment Variables (Names Only — Never Commit Values)

- `VITE_SUPABASE_URL` — Public Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY`) — Public Supabase publishable/anon key

> Never expose `SUPABASE_SERVICE_ROLE_KEY` in frontend build environment variables.

## 4. Build Commands

- Install: `npm install`
- Dev server: `npm run dev` (runs `node node_modules/vite/bin/vite.js`)
- Production build: `npm run build` (runs `node node_modules/vite/bin/vite.js build`)
