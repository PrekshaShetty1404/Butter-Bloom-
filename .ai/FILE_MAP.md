# File Map — Butter & Bloom

> **Last Updated:** 2026-12-04

## Root & SQL Files
- `database_setup.sql` — Canonical Phase 1 Supabase setup script (installed)
- `database_customer_upgrade.sql` — Additive Phase 2 customer tables, RLS & atomic RPCs (ready to run)
- `README.md`, `package.json`, `vite.config.js`, `index.html`, `.env`, `.env.example`, `.gitignore`

## Frontend Source (`src/`)
- `src/context/`: `AuthContext.jsx` (admin + customer auth), `CartContext.jsx` (guest + `cart_items` + server pricing), `WishlistContext.jsx` (guest + `wishlists`), `ToastContext.jsx`
- `src/components/storefront/`: `StorefrontLayout.jsx` (Header, Nav, Search, Mobile Drawer, `CartDrawer`, Footer), `ProductCard.jsx`, `QuickViewModal.jsx`
- `src/components/common/`, `forms/`, `layout/`, `tables/`: Shared Admin & Storefront UI primitives
- `src/services/`: 19 Admin services + `storefrontService.js` + `customerPortalService.js`
- `src/pages/storefront/`:
  - `HomePage.jsx`, `ShopPage.jsx`, `ProductDetailPage.jsx`
  - `CustomCakeBuilderPage.jsx`, `CustomEnquiryPage.jsx`
  - `CartPage.jsx`, `CheckoutPage.jsx`
  - `CustomerAuthPage.jsx`, `CustomerAccountPage.jsx`
  - `OrderTrackingPage.jsx`, `CmsInfoPage.jsx`
- `src/pages/{auth,dashboard,products,categories,variants,brand,suppliers,inventory,pricing,taxes,coupons,orders,customers,staff,content,shipping,settings,notifications,activity}/`: Complete Phase 1 Admin Panel
- `src/App.jsx`: Unified router mounting `/` storefront + `/admin/*` (and legacy admin aliases)
