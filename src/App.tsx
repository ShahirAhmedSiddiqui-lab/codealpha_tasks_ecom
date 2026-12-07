import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AdminRoute, ProtectedRoute } from './components/auth/RouteGuards';
import { StoreLayout } from './components/layout/StoreLayout';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import { WishlistProvider } from './context/WishlistContext';
import { HomePage } from './pages/HomePage';

const ShopPage = lazy(() => import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })));
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CartPage = lazy(() => import('./pages/CartPage').then((m) => ({ default: m.CartPage })));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage })));
const OrderSuccessPage = lazy(() =>
  import('./pages/OrderSuccessPage').then((m) => ({ default: m.OrderSuccessPage }))
);
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const OrderDetailPage = lazy(() =>
  import('./pages/OrderDetailPage').then((m) => ({ default: m.OrderDetailPage }))
);
const WishlistPage = lazy(() => import('./pages/WishlistPage').then((m) => ({ default: m.WishlistPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminProductsPage = lazy(() =>
  import('./pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminProductFormPage = lazy(() =>
  import('./pages/admin/AdminProductFormPage').then((m) => ({ default: m.AdminProductFormPage }))
);
const AdminOrdersPage = lazy(() =>
  import('./pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage }))
);
const AdminOrderDetailPage = lazy(() =>
  import('./pages/admin/AdminOrderDetailPage').then((m) => ({ default: m.AdminOrderDetailPage }))
);
const AdminUsersPage = lazy(() =>
  import('./pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
  }, [pathname, search]);
  return null;
}

function RouteFallback() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center text-sm text-slate-500">
      Loading...
    </div>
  );
}

function GlobalImageGuard() {
  useEffect(() => {
    const isProtectedMedia = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return false;
      return Boolean(target.closest('img, .bloop-img-protected'));
    };
    const handleContextMenu = (e: MouseEvent) => {
      if (isProtectedMedia(e.target)) {
        e.preventDefault();
      }
    };
    const handleDragStart = (e: DragEvent) => {
      if (isProtectedMedia(e.target)) {
        e.preventDefault();
      }
    };
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('dragstart', handleDragStart);
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('dragstart', handleDragStart);
    };
  }, []);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <GlobalImageGuard />
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  {/* Public Storefront Routes */}
                  <Route
                    path="/"
                    element={
                      <StoreLayout>
                        <HomePage />
                      </StoreLayout>
                    }
                  />
                  <Route
                    path="/shop"
                    element={
                      <StoreLayout>
                        <ShopPage />
                      </StoreLayout>
                    }
                  />
                  <Route
                    path="/product/:slug"
                    element={
                      <StoreLayout>
                        <ProductDetailPage />
                      </StoreLayout>
                    }
                  />
                  <Route
                    path="/cart"
                    element={
                      <StoreLayout>
                        <CartPage />
                      </StoreLayout>
                    }
                  />
                  <Route
                    path="/login"
                    element={
                      <StoreLayout>
                        <LoginPage />
                      </StoreLayout>
                    }
                  />
                  <Route
                    path="/register"
                    element={
                      <StoreLayout>
                        <RegisterPage />
                      </StoreLayout>
                    }
                  />

                  {/* Protected Customer Routes */}
                  <Route
                    path="/checkout"
                    element={
                      <StoreLayout>
                        <ProtectedRoute>
                          <CheckoutPage />
                        </ProtectedRoute>
                      </StoreLayout>
                    }
                  />
                  <Route
                    path="/order-success/:id"
                    element={
                      <StoreLayout>
                        <ProtectedRoute>
                          <OrderSuccessPage />
                        </ProtectedRoute>
                      </StoreLayout>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <StoreLayout>
                        <ProtectedRoute>
                          <ProfilePage />
                        </ProtectedRoute>
                      </StoreLayout>
                    }
                  />
                  <Route
                    path="/profile/orders"
                    element={
                      <StoreLayout>
                        <ProtectedRoute>
                          <ProfilePage />
                        </ProtectedRoute>
                      </StoreLayout>
                    }
                  />
                  <Route
                    path="/orders/:id"
                    element={
                      <StoreLayout>
                        <ProtectedRoute>
                          <OrderDetailPage />
                        </ProtectedRoute>
                      </StoreLayout>
                    }
                  />
                  <Route
                    path="/wishlist"
                    element={
                      <StoreLayout>
                        <ProtectedRoute>
                          <WishlistPage />
                        </ProtectedRoute>
                      </StoreLayout>
                    }
                  />

                  {/* Admin Routes */}
                  <Route
                    path="/admin"
                    element={
                      <AdminRoute>
                        <AdminDashboardPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/products"
                    element={
                      <AdminRoute>
                        <AdminProductsPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/products/new"
                    element={
                      <AdminRoute>
                        <AdminProductFormPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/products/:id/edit"
                    element={
                      <AdminRoute>
                        <AdminProductFormPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/orders"
                    element={
                      <AdminRoute>
                        <AdminOrdersPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/orders/:id"
                    element={
                      <AdminRoute>
                        <AdminOrderDetailPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/users"
                    element={
                      <AdminRoute>
                        <AdminUsersPage />
                      </AdminRoute>
                    }
                  />

                  {/* 404 */}
                  <Route
                    path="*"
                    element={
                      <StoreLayout>
                        <NotFoundPage />
                      </StoreLayout>
                    }
                  />
                </Routes>
              </Suspense>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
