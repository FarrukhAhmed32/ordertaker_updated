import './App.css';
import { AnimatedLayout } from './components/AnimatedLayout';
import { CartProvider } from './context/CartContext';
import { SessionProvider } from './context/SessionContext';
import { Login } from './pages/login';
import { OrderMenu } from './pages/order_menu';
import { Product } from './pages/product';
import { OrderSummary } from './pages/order_summary';
import { PayBill } from './pages/pay_bill';
import { PaymentMethod } from './pages/payment_method';
import { PendingTransaction } from './pages/pending_transaction';
import { Routes, Route } from 'react-router-dom'; // ✅ keep only this

function App() {
  return (
    <SessionProvider>
      <CartProvider>
        <Routes>
          <Route element={<AnimatedLayout />}>
            <Route path="/" element={<Login />} />
            <Route path="/order_menu" element={<OrderMenu />} />
            <Route path="/product" element={<Product />} />
            <Route path="/order_summary" element={<OrderSummary />} />
            <Route path="/pay_bill" element={<PayBill />} />
            <Route path="/payment_method" element={<PaymentMethod />} />
            <Route path="/pending_transaction" element={<PendingTransaction />} />
          </Route>
        </Routes>
      </CartProvider>
    </SessionProvider>
  );
}

export default App;