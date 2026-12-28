/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { StoreProvider, useStore } from './lib/StoreContext';
import { AdminPage } from './pages/AdminPage';
import { B2BPage } from './pages/B2BPage';
import { CartPage } from './pages/CartPage';
import { CatalogPage } from './pages/CatalogPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import { PoliciesPage } from './pages/PoliciesPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { TrackOrderPage } from './pages/TrackOrderPage';

function AppRouter() {
  const { route, toast } = useStore();
  const { path } = route;

  const isAdminRoute = path === '/admin' || path.startsWith('/admin/');

  let page: React.ReactNode;
  if (isAdminRoute) {
    page = <AdminPage />;
  } else if (path === '/' || path === '') {
    page = <HomePage />;
  } else if (path === '/products') {
    page = <CatalogPage />;
  } else if (path.startsWith('/category/')) {
    const slug = decodeURIComponent(path.replace('/category/', '').split('/')[0]);
    page = <CatalogPage categorySlug={slug} />;
  } else if (path.startsWith('/product/')) {
    const slug = decodeURIComponent(path.replace('/product/', '').split('/')[0]);
    page = <ProductDetailPage slug={slug} />;
  } else if (path === '/b2b') {
    page = <B2BPage />;
  } else if (path === '/cart') {
    page = <CartPage />;
  } else if (path === '/checkout') {
    page = <CheckoutPage />;
  } else if (path === '/track') {
    page = <TrackOrderPage />;
  } else if (path === '/policies') {
    page = <PoliciesPage />;
  } else {
    page = <HomePage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2] text-[#2A1F1D]">
      {!isAdminRoute && <Header />}
      <div className="flex-1">{page}</div>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <CartDrawer />}
      {!isAdminRoute && <FloatingWhatsApp />}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 start-1/2 -translate-x-1/2 z-50 bg-[#2A1F1D] text-[#FAF6F2] border-b-2 border-[#C89D5C] text-sm font-medium px-6 py-3 shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppRouter />
      </StoreProvider>
    </ErrorBoundary>
  );
}
