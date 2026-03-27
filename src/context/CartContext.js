import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';

const CART_KEY = 'qrordertaking_cart_v1';

export function makeLineId(productId, variationId) {
  return `${productId}-${variationId}`;
}

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(Boolean);
  } catch {
    return [];
  }
}

function persistCart(items) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    /* ignore quota */
  }
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const {
        product_id: productId,
        variation_id: variationId,
        name,
        unit_price: unitPrice,
        image,
        categoryName,
        description,
        quantity,
      } = action.payload;

      const lineId = makeLineId(productId, variationId);
      const addQty = Math.max(1, Number(quantity) || 1);
      const price = Number(unitPrice);
      const safePrice = Number.isFinite(price) ? price : 0;
      const idx = state.findIndex((l) => l.lineId === lineId);

      if (idx >= 0) {
        const next = [...state];
        next[idx] = {
          ...next[idx],
          quantity: next[idx].quantity + addQty,
        };
        return next;
      }

      return [
        ...state,
        {
          lineId,
          product_id: productId,
          variation_id: variationId,
          name: name || 'Item',
          unit_price: safePrice,
          image: image || null,
          categoryName: categoryName || '',
          description: description || '',
          quantity: addQty,
        },
      ];
    }
    case 'SET_QTY': {
      const { lineId, quantity } = action.payload;
      const qty = Number(quantity);
      if (!Number.isFinite(qty) || qty < 1) {
        return state.filter((l) => l.lineId !== lineId);
      }
      return state.map((l) => (l.lineId === lineId ? { ...l, quantity: qty } : l));
    }
    case 'REMOVE': {
      return state.filter((l) => l.lineId !== action.payload.lineId);
    }
    case 'CLEAR':
      return [];
    default:
      return state;
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, undefined, loadCart);

  useEffect(() => {
    persistCart(items);
  }, [items]);

  const addToCart = useCallback((payload) => {
    dispatch({ type: 'ADD', payload });
  }, []);

  const setLineQuantity = useCallback((lineId, quantity) => {
    dispatch({ type: 'SET_QTY', payload: { lineId, quantity } });
  }, []);

  const removeLine = useCallback((lineId) => {
    dispatch({ type: 'REMOVE', payload: { lineId } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR' });
  }, []);

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, l) => sum + l.unit_price * l.quantity, 0);
    const tax = Math.round(subtotal * 0.1);
    const total = subtotal + tax;
    return { subtotal, tax, total, count: items.reduce((n, l) => n + l.quantity, 0) };
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      addToCart,
      setLineQuantity,
      removeLine,
      clearCart,
      totals,
    }),
    [items, addToCart, setLineQuantity, removeLine, clearCart, totals]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
