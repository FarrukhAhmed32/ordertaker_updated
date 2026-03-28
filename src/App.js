import React, { Suspense, lazy } from 'react';
import './App.css';
import { CartProvider } from './context/CartContext';
import { SessionProvider } from './context/SessionContext';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useSession } from './context/SessionContext';

const AnimatedLayout = lazy(() => import('./components/AnimatedLayout').then((m) => ({ default: m.AnimatedLayout })));
const Login = lazy(() => import('./pages/login').then((m) => ({ default: m.Login })));
const OrderMenu = lazy(() => import('./pages/order_menu').then((m) => ({ default: m.OrderMenu })));
const Product = lazy(() => import('./pages/product').then((m) => ({ default: m.Product })));
const OrderSummary = lazy(() => import('./pages/order_summary').then((m) => ({ default: m.OrderSummary })));
const PayBill = lazy(() => import('./pages/pay_bill').then((m) => ({ default: m.PayBill })));
const PaymentMethod = lazy(() => import('./pages/payment_method').then((m) => ({ default: m.PaymentMethod })));
const PendingTransaction = lazy(() => import('./pages/pending_transaction').then((m) => ({ default: m.PendingTransaction })));

function hasPhoneInStorage() {
  try {
    const raw = sessionStorage.getItem('qrordertaking_contact_v1');
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return String(parsed?.contactNo || '').replace(/\D/g, '').length >= 10;
  } catch {
    return false;
  }
}

function RequirePhone({ children }) {
  const { contactNo } = useSession();
  const hasPhone = String(contactNo || '').replace(/\D/g, '').length >= 10 || hasPhoneInStorage();
  if (!hasPhone) return <Navigate to="/" replace />;
  return children;
}

function App() {
  return (
    <SessionProvider>
      <CartProvider>
        <Suspense fallback={<div className="container py-4 text-secondary">Loading...</div>}>
          <Routes>
            <Route element={<AnimatedLayout />}>
              <Route path="/" element={<Login />} />
              <Route path="/order_summary" element={<OrderSummary />} />
              <Route
                path="/order_menu"
                element={(
                  <RequirePhone>
                    <OrderMenu />
                  </RequirePhone>
                )}
              />
              <Route
                path="/product"
                element={(
                  <RequirePhone>
                    <Product />
                  </RequirePhone>
                )}
              />
              <Route
                path="/pay_bill"
                element={(
                  <RequirePhone>
                    <PayBill />
                  </RequirePhone>
                )}
              />
              <Route
                path="/payment_method"
                element={(
                  <RequirePhone>
                    <PaymentMethod />
                  </RequirePhone>
                )}
              />
              <Route
                path="/pending_transaction"
                element={(
                  <RequirePhone>
                    <PendingTransaction />
                  </RequirePhone>
                )}
              />
            </Route>
          </Routes>
        </Suspense>
      </CartProvider>
    </SessionProvider>
  );
}

export default App;