# Bugs, Missing References & Technical Issues

> **Last Updated:** 2026-12-04

---

## ISSUE-001: Missing `ref/reference-assets/` Directory and Campaign/Product Photography
- **Type:** Missing Reference Files
- **Status:** Open (Non-blocking for Phase 1 Admin Panel; image uploaders ready via Supabase Storage)

## ISSUE-002: `git` CLI Not Installed / Not Found on PATH
- **Type:** Local Environment / Tooling Issue
- **Affected Functionality:** Git repository initialization and commits.
- **Status:** Open (`.gitignore` created; requires Git for Windows installation)

## ISSUE-003: Starter `App.jsx` Placeholder Alerts Preventing Category & Product Creation (RESOLVED)
- **Description:** Previous `src/App.jsx` contained `alert('...will be connected after confirming your categories/products table structure')` and static empty states.
- **Root Cause:** Starter shell had not yet been wired to `public.categories`, `public.products`, `product_images`, and Supabase Storage.
- **Resolution:** Replaced with modular `CategoriesPage`, `ProductsPage`, `ProductFormPage`, `DashboardPage`, and all 18 Phase 1 admin modules connected to `database_setup.sql`.
- **Status:** Resolved

## ISSUE-004: Windows Folder Name `&` Character Breaking `npm run build` via `.bin\vite.cmd` (RESOLVED)
- **Description:** Running `vite build` via npm `.cmd` shim in `C:\Butter & Bloom` failed in `cmd.exe` (`'Bloom\node_modules\.bin\' is not recognized`).
- **Root Cause:** Unquoted `&` in directory path is interpreted as a command separator by Windows `cmd.exe` shim scripts.
- **Resolution:** Updated `package.json` scripts (`dev`, `build`, `preview`) to invoke `node node_modules/vite/bin/vite.js` directly. Verified `npm run build` exits 0.
- **Status:** Resolved
