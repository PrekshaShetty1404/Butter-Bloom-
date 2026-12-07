import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';

import { ProtectedAdminRoute } from './components/layout/ProtectedAdminRoute';
import { AdminLayout } from './components/layout/AdminLayout';
import { StorefrontLayout } from './components/storefront/StorefrontLayout';

// Customer Storefront Pages
import { HomePage } from './pages/storefront/HomePage';
import { ShopPage } from './pages/storefront/ShopPage';
import { ProductDetailPage } from './pages/storefront/ProductDetailPage';
import { CustomCakeBuilderPage } from './pages/storefront/CustomCakeBuilderPage';
import { CustomEnquiryPage } from './pages/storefront/CustomEnquiryPage';
import { CartPage } from './pages/storefront/CartPage';
import { CheckoutPage } from './pages/storefront/CheckoutPage';
import { CustomerAuthPage } from './pages/storefront/CustomerAuthPage';
import { CustomerAccountPage } from './pages/storefront/CustomerAccountPage';
import { OrderTrackingPage } from './pages/storefront/OrderTrackingPage';
import { CmsInfoPage } from './pages/storefront/CmsInfoPage';

// Admin Auth & Panel Pages (Phase 1)
import { LoginPage } from './pages/auth/LoginPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { UnauthorizedPage } from './pages/auth/UnauthorizedPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { ProductsPage } from './pages/products/ProductsPage';
import { ProductFormPage } from './pages/products/ProductFormPage';
import { CategoriesPage } from './pages/categories/CategoriesPage';
import { VariantsPage } from './pages/variants/VariantsPage';
import { BrandSettingsPage } from './pages/brand/BrandSettingsPage';
import { SuppliersPage } from './pages/suppliers/SuppliersPage';
import { InventoryPage } from './pages/inventory/InventoryPage';
import { PricingPage } from './pages/pricing/PricingPage';
import { TaxesPage } from './pages/taxes/TaxesPage';
import { CouponsPage } from './pages/coupons/CouponsPage';
import { OrdersPage } from './pages/orders/OrdersPage';
import { CustomersPage } from './pages/customers/CustomersPage';
import { StaffPage } from './pages/staff/StaffPage';
import { ContentPage } from './pages/content/ContentPage';
import { ShippingPage } from './pages/shipping/ShippingPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { NotificationsPage } from './pages/notifications/NotificationsPage';
import { ActivityLogsPage } from './pages/activity/ActivityLogsPage';

const AdminNestedRoutes = (
  <>
    <Route index element={<Navigate to="dashboard" replace />} />
    <Route path="dashboard" element={<DashboardPage />} />
    <Route path="products" element={<ProductsPage />} />
    <Route path="products/add" element={<ProductFormPage />} />
    <Route path="products/:id/edit" element={<ProductFormPage />} />
    <Route path="categories" element={<CategoriesPage />} />
    <Route path="categories/add" element={<CategoriesPage openAddOnMount />} />
    <Route path="variants" element={<VariantsPage />} />
    <Route path="brand" element={<BrandSettingsPage />} />
    <Route path="suppliers" element={<SuppliersPage />} />
    <Route path="inventory" element={<InventoryPage />} />
    <Route path="pricing" element={<PricingPage />} />
    <Route path="taxes" element={<TaxesPage />} />
    <Route path="coupons" element={<CouponsPage />} />
    <Route path="orders" element={<OrdersPage />} />
    <Route path="customers" element={<CustomersPage />} />
    <Route path="staff" element={<StaffPage />} />
    <Route path="content" element={<ContentPage />} />
    <Route path="shipping" element={<ShippingPage />} />
    <Route path="settings" element={<SettingsPage />} />
    <Route path="notifications" element={<NotificationsPage />} />
    <Route path="activity" element={<ActivityLogsPage />} />
  </>
);

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <WishlistProvider>
          <CartProvider>
            <BrowserRouter>
              <Routes>
                {/* Customer Storefront Routes */}
                <Route element={<StorefrontLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/shop" element={<ShopPage />} />
                  <Route path="/shop/:categorySlug" element={<ShopPage />} />
                  <Route path="/product/:slug" element={<ProductDetailPage />} />
                  <Route path="/custom-cakes" element={<CustomCakeBuilderPage />} />
                  <Route path="/custom-enquiry" element={<CustomEnquiryPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/customer/login" element={<CustomerAuthPage />} />
                  <Route path="/account" element={<CustomerAccountPage />} />
                  <Route path="/track-order" element={<OrderTrackingPage />} />
                  <Route path="/about" element={<CmsInfoPage pageType="about" />} />
                  <Route path="/contact" element={<CmsInfoPage pageType="contact" />} />
                  <Route path="/faqs" element={<CmsInfoPage pageType="faqs" />} />
                  <Route path="/policies" element={<CmsInfoPage pageType="policies" />} />
                  <Route path="/policies/:slug" element={<CmsInfoPage pageType="policies" />} />
                </Route>

                {/* Admin & Shared Auth Routes */}
                <Route path="/admin/login" element={<LoginPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/unauthorized" element={<UnauthorizedPage />} />

                {/* Protected Admin Panel under /admin/* */}
                <Route element={<ProtectedAdminRoute />}>
                  <Route path="/admin" element={<AdminLayout />}>
                    {AdminNestedRoutes}
                    <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                  </Route>

                  {/* Backward-compatible Phase 1 Admin routes */}
                  <Route element={<AdminLayout />}>{AdminNestedRoutes}</Route>
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </CartProvider>
        </WishlistProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
