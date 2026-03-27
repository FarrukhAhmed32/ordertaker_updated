import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import backIcon from '../assets/img/back.png';
import menuBanner from '../assets/img/menu_banner.png';
import placeholderImg from '../assets/img/product-1.png';
import { useCart } from '../context/CartContext';
import { menuProductToCartAddPayload } from '../models';
import { fadeUpItem, staggerContainer } from '../motion/variants';

export const Product = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedVegetable, setSelectedVegetable] = useState('egg');
  const [imageSrc, setImageSrc] = useState(menuBanner);

  const hydrateProduct = useCallback(() => {
    const raw = sessionStorage.getItem('selectedProduct');
    if (!raw) {
      setSelectedProduct(null);
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        setSelectedProduct(null);
        return;
      }
      setSelectedProduct(parsed);
      setImageSrc(parsed.image || menuBanner);
    } catch {
      setSelectedProduct(null);
    }
  }, []);

  useEffect(() => {
    hydrateProduct();
  }, [hydrateProduct]);

  const increaseQuantity = () => {
    setQuantity((prev) => prev + 1);
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const handleAddToCart = () => {
    if (!selectedProduct) return;
    const payload = menuProductToCartAddPayload(selectedProduct, quantity);
    if (!payload) return;
    addToCart(payload);
    navigate('/order_summary');
  };

  const goBack = () => {
    navigate('/order_menu');
  };

  if (!selectedProduct) {
    return (
      <div className="product-loading">
        <motion.div
          className="product-loading-pulse"
          animate={{ scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
        />
        <p className="text-secondary mb-2">Loading your dish…</p>
        <button type="button" className="btn btn-link" onClick={goBack}>
          Back to menu
        </button>
      </div>
    );
  }

  const canAddToCart =
    selectedProduct.product_id != null && selectedProduct.variation_id != null;

  const displayPrice = Number(selectedProduct.price);
  const safePrice = Number.isFinite(displayPrice) ? displayPrice : 0;

  return (
    <>
      <motion.div
        className="d-flex align-items-center position-relative my-4 px-2"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <motion.button
          type="button"
          onClick={goBack}
          className="btn menu-header-btn position-absolute start-1 ps-4"
          whileTap={{ scale: 0.95 }}
        >
          <img src={backIcon} alt="" />
        </motion.button>
        <h1 className="display-6 fw-medium mb-0 mx-auto">Item Detail</h1>
      </motion.div>

      <motion.div
        className="overflow-hidden"
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.img
          src={imageSrc}
          alt=""
          className="product_banner"
          style={{ display: 'block' }}
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.6 }}
          onError={() => setImageSrc(placeholderImg)}
        />
      </motion.div>

      <motion.div
        className="container d-flex my-5 px-4 justify-content-between align-items-start gap-3"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={fadeUpItem} className="flex-grow-1">
          <h4 className="fw-semibold">{selectedProduct.name}</h4>
          <p className="text-secondary mb-0">
            {selectedProduct.description || selectedProduct.categoryName || ' '}
          </p>
        </motion.div>
        <motion.div variants={fadeUpItem}>
          <h4 className="red-text fw-bold mb-0">Rs.{safePrice}</h4>
        </motion.div>
      </motion.div>

      <motion.div
        className="container my-4 px-4"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.35 }}
      >
        <div className="product-section-title mb-3">Vegetables</div>
        <motion.div
          className="form-check p-3 rounded-3"
          style={{ background: 'rgba(255, 90, 90, 0.06)' }}
          whileTap={{ scale: 0.99 }}
        >
          <input
            className="form-check-input border-dark"
            type="radio"
            name="vegetableOption"
            id="eggOption"
            checked={selectedVegetable === 'egg'}
            onChange={() => setSelectedVegetable('egg')}
          />
          <label className="form-check-label ms-1" htmlFor="eggOption">
            Egg
          </label>
        </motion.div>
      </motion.div>

      <div className="d-flex justify-content-center my-4">
        <div className="qty-btn">
          <motion.button type="button" onClick={decreaseQuantity} whileTap={{ scale: 0.9 }}>
            −
          </motion.button>
          <AnimatePresence mode="wait">
            <motion.span
              key={quantity}
              className="qty-number"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.15 }}
            >
              {quantity}
            </motion.span>
          </AnimatePresence>
          <motion.button type="button" onClick={increaseQuantity} whileTap={{ scale: 0.9 }}>
            +
          </motion.button>
        </div>
      </div>

      {!canAddToCart && (
        <p className="text-center text-danger small px-4 mb-2">
          This item is missing product data. Open it again from the menu.
        </p>
      )}

      <div className="bottom-cart-button">
        <motion.button
          type="button"
          className="btn btn-cart w-100 py-3"
          onClick={handleAddToCart}
          disabled={!canAddToCart}
          whileHover={canAddToCart ? { scale: 1.01 } : undefined}
          whileTap={canAddToCart ? { scale: 0.98 } : undefined}
        >
          Add To Cart
        </motion.button>
      </div>
    </>
  );
};
