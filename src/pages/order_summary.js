import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import backIcon from '../assets/img/back.png';
import placeholderImg from '../assets/img/product-1.png';
import { useCart } from '../context/CartContext';
import { modalBackdrop, modalPanel, fadeUpItem, staggerContainer } from '../motion/variants';

export const OrderSummary = () => {
  const navigate = useNavigate();
  const { items, setLineQuantity, totals, clearCart } = useCart();
  const [showModal, setShowModal] = useState(false);

  const increaseQuantity = (lineId, current) => {
    setLineQuantity(lineId, current + 1);
  };

  const decreaseQuantity = (lineId, current) => {
    setLineQuantity(lineId, current - 1);
  };

  const placeOrder = () => {
    setShowModal(true);
  };

  const modalOK = () => {
    setShowModal(false);
    clearCart();
    navigate('/');
  };

  const goBack = () => {
    navigate('/order_menu');
  };

  const subtotal = Number.isFinite(totals.subtotal) ? totals.subtotal : 0;
  const tax = Number.isFinite(totals.tax) ? totals.tax : 0;
  const total = Number.isFinite(totals.total) ? totals.total : 0;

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
        <h1 className="display-6 fw-medium mb-0 mx-auto">Order Summary</h1>
      </motion.div>

      {items.length === 0 ? (
        <div className="container px-3 text-center py-5" style={{ paddingBottom: '120px' }}>
          <p className="text-secondary mb-4">Your cart is empty. Add something delicious from the menu.</p>
          <motion.button
            type="button"
            className="btn login-btn px-4"
            onClick={() => navigate('/order_menu')}
            whileTap={{ scale: 0.98 }}
          >
            Browse menu
          </motion.button>
        </div>
      ) : (
        <motion.div
          className="container px-3 pb-5"
          style={{ paddingBottom: '220px' }}
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {items.map((item, index) => (
            <motion.div
              key={item.lineId}
              className="card border-0 shadow-sm mb-3 product-order-summary-card"
              variants={fadeUpItem}
              custom={index}
            >
              <div className="card-body p-3">
                <div className="d-flex align-items-center">
                  <motion.img
                    src={item.image || placeholderImg}
                    alt={item.name}
                    className="me-3 product-order-summary-card-img"
                    style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = placeholderImg;
                    }}
                  />
                  <div className="flex-grow-1 min-w-0">
                    <h5 className="mb-1 fw-medium text-truncate" title={item.name}>
                      {item.name}
                    </h5>
                    <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
                      <span className="fw-bold">Rs.{item.unit_price}</span>
                      <div className="qty-btn py-2 px-3">
                        <motion.button
                          type="button"
                          onClick={() => decreaseQuantity(item.lineId, item.quantity)}
                          whileTap={{ scale: 0.9 }}
                        >
                          −
                        </motion.button>
                        <span className="qty-number">{item.quantity}</span>
                        <motion.button
                          type="button"
                          onClick={() => increaseQuantity(item.lineId, item.quantity)}
                          whileTap={{ scale: 0.9 }}
                        >
                          +
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {items.length > 0 && (
        <motion.div
          className="bottom-section w-100 position-fixed bottom-0 start-0"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 280, damping: 32, delay: 0.1 }}
        >
          <div className="row-text">
            <span>Sub Total</span>
            <span>PKR {subtotal}</span>
          </div>

          <div className="row-text">
            <span>Tax 10%</span>
            <span>PKR {tax}</span>
          </div>

          <div className="divider" />

          <div className="row-text total-row">
            <span>Total</span>
            <span>PKR {total}</span>
          </div>

          <motion.div
            className="order-btn text-center fw-bold"
            onClick={placeOrder}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') placeOrder();
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Place Order
          </motion.div>
        </motion.div>
      )}

      <AnimatePresence>
        {showModal && (
          <motion.div
            className="modal-backdrop-ui"
            role="presentation"
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={modalOK}
          >
            <motion.div
              className="modal-panel-ui modal-panel-centered p-0 overflow-hidden"
              role="dialog"
              aria-modal="true"
              aria-labelledby="order-success-title"
              variants={modalPanel}
              initial="hidden"
              animate="visible"
              exit="hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-body text-center py-5 px-5">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 18, delay: 0.1 }}
                  className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle bg-success bg-opacity-10 text-success"
                  style={{ width: 64, height: 64 }}
                >
                  <span className="fs-2" aria-hidden="true">
                    ✓
                  </span>
                </motion.div>
                <h4 id="order-success-title" className="modal-title mb-2">
                  Your Order Has Been <br /> Placed Successfully.
                </h4>
                <p className="text-secondary small mb-4">We will bring it to your table shortly.</p>
                <motion.button
                  type="button"
                  className="modal-btn text-center py-3 fs-5"
                  onClick={modalOK}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Ok
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
