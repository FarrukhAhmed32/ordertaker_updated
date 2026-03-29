import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import backIcon from '../assets/img/back.png';
import menuBanner from '../assets/img/menu_banner.png';
import placeholderImg from '../assets/img/product-1.png';
import { useCart } from '../context/CartContext';
import { menuProductToCartAddPayload } from '../models';
import { fadeUpItem, modalBackdrop, modalPanelBottom, staggerContainer } from '../motion/variants';

export const Product = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [note, setNote] = useState('');
  const [selectedModifiers, setSelectedModifiers] = useState({});
  const [isModifierModalOpen, setIsModifierModalOpen] = useState(false);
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

  useEffect(() => {
    if (!selectedProduct) return;
    // Debug payload from menu -> product detail for modifier verification.
    // eslint-disable-next-line no-console
    console.log('[Product Detail] selectedProduct:', selectedProduct);
  }, [selectedProduct]);

  useEffect(() => {
    // eslint-disable-next-line no-console
    console.log('[Product Detail] selectedModifiers:', selectedModifiers);
  }, [selectedModifiers]);

  const increaseQuantity = () => setQuantity((prev) => prev + 1);
  const decreaseQuantity = () => setQuantity((prev) => Math.max(1, prev - 1));

  const setModifierQuantity = (option, nextQty) => {
    const qty = Math.max(0, Number(nextQty) || 0);
    setSelectedModifiers((prev) => {
      const next = { ...prev };
      if (qty < 1) {
        delete next[option.variation_id];
        return next;
      }
      next[option.variation_id] = {
        variation_id: option.variation_id,
        name: option.name,
        quantity: qty,
        unit_price: Number(option.price) || 0,
      };
      return next;
    });
  };

  const handleAddToCart = () => {
    if (!selectedProduct) return;
    const payload = menuProductToCartAddPayload(
      {
        ...selectedProduct,
        note,
        modifiers: Object.values(selectedModifiers),
      },
      quantity
    );
    if (!payload) return;
    addToCart(payload);
    navigate('/order_menu');
  };

  const goBack = () => navigate('/order_menu');

  if (!selectedProduct) {
    return (
      <div className="product-loading">
        <motion.div
          className="product-loading-pulse"
          animate={{ scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
        />
        <p className="text-secondary mb-2">Loading your dish...</p>
        <button type="button" className="btn btn-link" onClick={goBack}>
          Back to menu
        </button>
      </div>
    );
  }

  const canAddToCart = selectedProduct.product_id != null && selectedProduct.variation_id != null;
  const basePrice = Number.isFinite(Number(selectedProduct.price)) ? Number(selectedProduct.price) : 0;
  const modifierSets = Array.isArray(selectedProduct.modifier_sets) ? selectedProduct.modifier_sets : [];
  const selectedModifierRows = Object.values(selectedModifiers);
  const modifierTotal = selectedModifierRows.reduce(
    (sum, row) => sum + ((Number(row.unit_price) || 0) * (Number(row.quantity) || 0)),
    0
  );
  const finalUnitPrice = basePrice + modifierTotal;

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
          <p className="text-secondary mb-0">{selectedProduct.description || selectedProduct.categoryName || ' '}</p>
        </motion.div>
        <motion.div variants={fadeUpItem}>
          <h4 className="red-text fw-bold mb-0">Rs.{finalUnitPrice}</h4>
        </motion.div>
      </motion.div>

      <motion.div className="container my-4 px-4" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
          <div className="product-section-title mb-0">Modifiers</div>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary rounded-pill px-3"
            onClick={() => setIsModifierModalOpen(true)}
            disabled={!modifierSets.length}
          >
            {modifierSets.length ? 'Choose' : 'Not available'}
          </button>
        </div>
        {selectedModifierRows.length > 0 ? (
          <div className="small text-secondary">
            {selectedModifierRows.map((modifier) => (
              <div key={modifier.variation_id}>
                {modifier.quantity} x {modifier.name} (+Rs.{modifier.unit_price})
              </div>
            ))}
          </div>
        ) : (
          <div className="small text-secondary">No modifiers selected.</div>
        )}
      </motion.div>

      <motion.div className="container my-4 px-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="product-section-title mb-2">Note (optional)</div>
        <textarea
          className="form-control rounded-3"
          rows={2}
          placeholder="Special instructions, e.g. Less spicy"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </motion.div>

      <div className="d-flex justify-content-center my-4">
        <div className="qty-btn">
          <motion.button type="button" onClick={decreaseQuantity} whileTap={{ scale: 0.9 }}>
            -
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
        <p className="text-center text-danger small px-4 mb-2">This item is missing product data. Open it again from the menu.</p>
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

      <AnimatePresence>
        {isModifierModalOpen && (
          <motion.div
            className="modal-backdrop-ui modal-backdrop-bottom"
            role="presentation"
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={() => setIsModifierModalOpen(false)}
          >
            <motion.div
              className="modal-panel-ui"
              role="dialog"
              aria-modal="true"
              aria-labelledby="modifier-modal-title"
              variants={modalPanelBottom}
              initial="hidden"
              animate="visible"
              exit="hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-body p-0 modifier-modal-body">
                <div className="p-4 pb-0">
                <div className="mx-auto rounded-pill bg-secondary bg-opacity-10 mb-3" style={{ width: 40, height: 5 }} />
                <h3 id="modifier-modal-title" className="modal-title fw-bold mb-3">
                  Select Modifiers
                </h3>
                {modifierSets.length === 0 && <p className="text-secondary small mb-4">No modifiers found for this item.</p>}
                <div className="modifier-list-scroll pb-4">
                  {modifierSets.map((set) => (
                    <div key={set.id} className="mb-4">
                      <p className="mb-1 fw-semibold modifier-set-heading">{set.name}</p>
                      <p className="small text-secondary mb-2">{set.max > 0 ? `Select up to ${set.max}` : 'Select as needed'}</p>
                      {(set.options || []).map((option) => {
                        const qty = selectedModifiers[option.variation_id]?.quantity || 0;
                        return (
                          <div key={option.variation_id} className="d-flex align-items-center justify-content-between py-2 border-bottom">
                            <div className="pe-2">
                              <div className="fw-medium">{option.name}</div>
                              <div className="small text-secondary">+Rs.{option.price}</div>
                            </div>
                            <div className="qty-btn py-2 px-3">
                              <button type="button" onClick={() => setModifierQuantity(option, qty - 1)}>
                                -
                              </button>
                              <span className="qty-number">{qty}</span>
                              <button type="button" onClick={() => setModifierQuantity(option, qty + 1)}>
                                +
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
                </div>
                <div className="modifier-modal-footer p-3 pt-2">
                  <button type="button" className="modal-btn text-center py-3 fs-5 mt-0" onClick={() => setIsModifierModalOpen(false)}>
                    Done
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
