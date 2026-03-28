import React from 'react';
import './App.css';
import { CartProvider } from './context/CartContext';
import { SessionProvider } from './context/SessionContext';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useSession } from './context/SessionContext';
import { AnimatedLayout } from './components/AnimatedLayout';
import { Login } from './pages/login';
import { OrderMenu } from './pages/order_menu';
import { Product } from './pages/product';
import { OrderSummary } from './pages/order_summary';
import { PayBill } from './pages/pay_bill';
import { PaymentMethod } from './pages/payment_method';
import { PendingTransaction } from './pages/pending_transaction';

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
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </CartProvider>
    </SessionProvider>
  );
}

export default App;