import React, { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { PageTransition, PageSkeleton } from '../lib/motion';

const Home = lazy(() => import('../pages/Home').then(m => ({ default: m.Home })));
const Shop = lazy(() => import('../pages/Shop').then(m => ({ default: m.Shop })));
const ProductDetail = lazy(() => import('../pages/ProductDetail').then(m => ({ default: m.ProductDetail })));
const CartPage = lazy(() => import('../pages/CartPage').then(m => ({ default: m.CartPage })));
const CheckoutPage = lazy(() => import('../pages/CheckoutPage').then(m => ({ default: m.CheckoutPage })));
const OrderSuccess = lazy(() => import('../pages/OrderSuccess').then(m => ({ default: m.OrderSuccess })));
const WishlistPage = lazy(() => import('../pages/WishlistPage').then(m => ({ default: m.WishlistPage })));
const AccountPage = lazy(() => import('../pages/AccountPage').then(m => ({ default: m.AccountPage })));
const AuthPage = lazy(() => import('../pages/AuthPage').then(m => ({ default: m.AuthPage })));
const HelpPage = lazy(() => import('../pages/HelpPage').then(m => ({ default: m.HelpPage })));
const ContactPage = lazy(() => import('../pages/ContactPage').then(m => ({ default: m.ContactPage })));
const AboutPage = lazy(() => import('../pages/AboutPage').then(m => ({ default: m.AboutPage })));
const LegalPages = lazy(() => import('../pages/LegalPages').then(m => ({ default: m.LegalPages })));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

const AdminDashboard = lazy(() => import('../pages/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const AdminProducts = lazy(() => import('../pages/AdminProducts').then(m => ({ default: m.AdminProducts })));
const AdminOrders = lazy(() => import('../pages/AdminOrders').then(m => ({ default: m.AdminOrders })));
const AdminCustomers = lazy(() => import('../pages/AdminCustomers').then(m => ({ default: m.AdminCustomers })));
const AdminInventory = lazy(() => import('../pages/AdminInventory').then(m => ({ default: m.AdminInventory })));
const AdminReviews = lazy(() => import('../pages/AdminReviews').then(m => ({ default: m.AdminReviews })));
const AdminCoupons = lazy(() => import('../pages/AdminCoupons').then(m => ({ default: m.AdminCoupons })));

import { AnnouncementBar } from '../components/common/AnnouncementBar';
import { Header } from '../components/common/Header';
import { Footer } from '../components/common/Footer';
import { MobileNav } from '../components/common/MobileNav';
import { SearchOverlay } from '../components/common/SearchOverlay';
import { MiniCart } from '../components/common/MiniCart';
import { Toast } from '../components/common/Toast';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { AdminRoute } from '../components/auth/AdminRoute';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

const CustomerLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-color)] text-[var(--text-primary)] transition-colors">
      <AnnouncementBar />
      <Header />
      <main className="flex-1">
        <Suspense fallback={<PageSkeleton />}>
          <PageTransition>{children}</PageTransition>
        </Suspense>
      </main>
      <Footer />
      <MobileNav />
      <SearchOverlay />
      <MiniCart />
      <Toast />
    </div>
  );
};

export const AppRoutes: React.FC = () => {
  const location = useLocation();

  // Group /shop/:category under a shared key so category filter changes preserve layout smoothly
  const routeTransitionKey = location.pathname.startsWith('/shop')
    ? '/shop'
    : location.pathname;

  return (
    <>
      <ScrollToTop />
      <AnimatePresence mode="wait">
        <Routes location={location} key={routeTransitionKey}>
          {/* Customer Routes */}
          <Route path="/" element={<CustomerLayout><Home /></CustomerLayout>} />
          <Route path="/shop" element={<CustomerLayout><Shop /></CustomerLayout>} />
          <Route path="/shop/:category" element={<CustomerLayout><Shop /></CustomerLayout>} />
          <Route path="/search" element={<CustomerLayout><Shop /></CustomerLayout>} />
          <Route path="/product/:slug" element={<CustomerLayout><ProductDetail /></CustomerLayout>} />
          <Route path="/cart" element={<CustomerLayout><CartPage /></CustomerLayout>} />
          <Route path="/checkout" element={<CustomerLayout><ProtectedRoute><CheckoutPage /></ProtectedRoute></CustomerLayout>} />
          <Route path="/order/success" element={<CustomerLayout><OrderSuccess /></CustomerLayout>} />
          <Route path="/order/success/:id" element={<CustomerLayout><OrderSuccess /></CustomerLayout>} />
          <Route path="/wishlist" element={<CustomerLayout><WishlistPage /></CustomerLayout>} />
          <Route path="/account" element={<CustomerLayout><ProtectedRoute><AccountPage /></ProtectedRoute></CustomerLayout>} />
          <Route path="/auth" element={<CustomerLayout><AuthPage /></CustomerLayout>} />
          <Route path="/help" element={<CustomerLayout><HelpPage /></CustomerLayout>} />
          <Route path="/contact" element={<CustomerLayout><ContactPage /></CustomerLayout>} />
          <Route path="/about" element={<CustomerLayout><AboutPage /></CustomerLayout>} />
          <Route path="/privacy" element={<CustomerLayout><LegalPages /></CustomerLayout>} />
          <Route path="/terms" element={<CustomerLayout><LegalPages /></CustomerLayout>} />
          <Route path="/shipping-policy" element={<CustomerLayout><LegalPages /></CustomerLayout>} />
          <Route path="/return-policy" element={<CustomerLayout><LegalPages /></CustomerLayout>} />
          <Route path="/cookie-policy" element={<CustomerLayout><LegalPages /></CustomerLayout>} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminRoute><Suspense fallback={<PageSkeleton />}><AdminDashboard /><Toast /></Suspense></AdminRoute>} />
          <Route path="/admin/products" element={<AdminRoute><Suspense fallback={<PageSkeleton />}><AdminProducts /><Toast /></Suspense></AdminRoute>} />
          <Route path="/admin/orders" element={<AdminRoute><Suspense fallback={<PageSkeleton />}><AdminOrders /><Toast /></Suspense></AdminRoute>} />
          <Route path="/admin/customers" element={<AdminRoute><Suspense fallback={<PageSkeleton />}><AdminCustomers /><Toast /></Suspense></AdminRoute>} />
          <Route path="/admin/inventory" element={<AdminRoute><Suspense fallback={<PageSkeleton />}><AdminInventory /><Toast /></Suspense></AdminRoute>} />
          <Route path="/admin/reviews" element={<AdminRoute><Suspense fallback={<PageSkeleton />}><AdminReviews /><Toast /></Suspense></AdminRoute>} />
          <Route path="/admin/coupons" element={<AdminRoute><Suspense fallback={<PageSkeleton />}><AdminCoupons /><Toast /></Suspense></AdminRoute>} />

          {/* 404 */}
          <Route path="*" element={<CustomerLayout><NotFoundPage /></CustomerLayout>} />
        </Routes>
      </AnimatePresence>
    </>
  );
};
