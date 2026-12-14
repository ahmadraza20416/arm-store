import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CompareDrawer } from './components/CompareDrawer';
import { ArmAssistDrawer } from './components/ArmAssistDrawer';
import { CartDrawer } from './components/CartDrawer';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const CatalogPage = lazy(() => import('./pages/CatalogPage').then((m) => ({ default: m.CatalogPage })));
const ProductPage = lazy(() => import('./pages/ProductPage').then((m) => ({ default: m.ProductPage })));
const CartPage = lazy(() => import('./pages/CartPage').then((m) => ({ default: m.CartPage })));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage })));
const OrdersPage = lazy(() => import('./pages/OrdersPage').then((m) => ({ default: m.OrdersPage })));
const AccountPage = lazy(() => import('./pages/AccountPage').then((m) => ({ default: m.AccountPage })));
const AuthPage = lazy(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })));
const SellerCentralPage = lazy(() => import('./pages/SellerCentralPage').then((m) => ({ default: m.SellerCentralPage })));

function PageSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="h-44 rounded-3xl bg-[#E6E3DC]/70 dark:bg-zinc-800/80 animate-pulse" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-72 rounded-3xl bg-[#E6E3DC]/70 dark:bg-zinc-800/80 animate-pulse" />
        ))}
      </div>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <div className="min-h-dvh flex flex-col bg-[#F7F6F2] dark:bg-[#09090B] text-[#141413] dark:text-zinc-100 transition-colors">
          <Header />
          <main id="main-content" className="flex-1">
            <Suspense fallback={<PageSkeleton />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/catalog" element={<CatalogPage />} />
                <Route path="/product/:slug" element={<ProductPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="/account" element={<AccountPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/admin" element={<SellerCentralPage />} />
                <Route path="/seller-central" element={<SellerCentralPage />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
          <CompareDrawer />
          <ArmAssistDrawer />
          <CartDrawer />
        </div>
      </StoreProvider>
    </BrowserRouter>
  );
}
