import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import backIcon from '../assets/img/back.png';
import searchIcon from '../assets/img/search.png';
import logo from '../assets/img/logo.png';
import footerLogo from '../assets/img/footer_logo.png';
import { modalBackdrop, modalPanelBottom, fadeUpItem, staggerContainer } from '../motion/variants';

export const PayBill = () => {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);

  const orderItems = [
    { name: 'Chicken Corn Soup', quantity: 1, price: 900 },
    { name: 'Seekh Kabab', quantity: 1, price: 700 },
    { name: 'Paneer Tikka', quantity: 3, price: 850 },
    { name: 'Biryani', quantity: 4, price: 1200 },
  ];

  const calculateSubtotal = () => {
    return orderItems.reduce((total, item) => total + item.price, 0);
  };

  const calculateDiscount = () => {
    return 360;
  };

  const calculateTax = () => {
    return 465;
  };

  const calculateTotal = () => {
    return calculateSubtotal() - calculateDiscount() + calculateTax();
  };

  const openPayModal = () => {
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const splitTheBill = () => {
    closeModal();
    alert('Split bill functionality coming soon!');
  };

  const payFullBill = () => {
    closeModal();
    navigate('/payment_method');
  };

  const goBack = () => {
    navigate('/');
  };

  return (
    <>
      <motion.div
        className="menu-header"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45 }}
      >
        <div className="d-flex justify-content-between pt-3 px-3">
          <motion.button type="button" onClick={goBack} className="btn menu-header-btn" whileTap={{ scale: 0.95 }}>
            <img src={backIcon} alt="" />
          </motion.button>
          <motion.button type="button" className="btn menu-header-btn" whileTap={{ scale: 0.95 }}>
            <img src={searchIcon} alt="" />
          </motion.button>
        </div>
        <motion.div
          className="menu-header-logo ms-3"
          initial={{ opacity: 0, y: 18, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.12, type: 'spring', stiffness: 260, damping: 22 }}
        >
          <img src={logo} alt="" className="menu-logo" />
        </motion.div>
      </motion.div>

      <motion.div
        className="container my-5 pt-3 text-center"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05, duration: 0.35 }}
      >
        <h5 className="fw-semibold">Table 12</h5>
        <p className="text-secondary small mb-0">Review your bill before paying</p>
      </motion.div>

      <motion.div
        className="container d-flex justify-content-between px-3 align-items-end"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.h2 className="fw-semibold mb-0" variants={fadeUpItem}>
          Pay Your Bill
        </motion.h2>
        <motion.h2 className="red-text fw-bold mb-0" variants={fadeUpItem}>
          Rs.{calculateTotal()}
        </motion.h2>
      </motion.div>

      <motion.div
        className="container px-3 mt-4"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
      >
        <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
          <div className="card-body p-4">
            <h5 className="fw-semibold mb-3">Order Details</h5>

            {orderItems.map((item, index) => (
              <motion.div
                key={item.name}
                className="d-flex justify-content-between mb-2"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.08 + index * 0.04 }}
              >
                <span>
                  {item.quantity} {item.name}
                </span>
                <span className="fw-medium">Rs. {item.price}</span>
              </motion.div>
            ))}

            <hr className="my-3" />

            <div className="d-flex justify-content-between mb-2">
              <span className="fw-semibold">Sub Total</span>
              <span className="fw-semibold">Rs. {calculateSubtotal()}</span>
            </div>

            <div className="d-flex justify-content-between mb-2 text-secondary">
              <span>Discount</span>
              <span>Rs. {calculateDiscount()}</span>
            </div>

            <div className="d-flex justify-content-between mb-2 text-secondary">
              <span>Tax 10%</span>
              <span>Rs. {calculateTax()}</span>
            </div>

            <hr className="my-3" />

            <div className="d-flex justify-content-between fw-bold align-items-baseline">
              <span className="fs-2">Total</span>
              <span className="red-text fs-2">Rs. {calculateTotal()}</span>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="d-flex justify-content-center text-secondary align-items-center mt-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
      >
        Pay securely with
        <img src={footerLogo} alt="" className="ms-2" />
      </motion.div>

      <div className="container px-5 my-4 text-center">
        <p className="text-secondary small">
          I accept the General terms of use and the Privacy Policy and can start using retale now.
        </p>
      </div>

      <div className="container px-4 mb-5 pb-4">
        <motion.button
          type="button"
          className="modal-btn text-center py-3 fs-5 w-100"
          onClick={openPayModal}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
        >
          Pay Or Split Bill
        </motion.button>
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div
            className="modal-backdrop-ui modal-backdrop-bottom"
            role="presentation"
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={closeModal}
          >
            <motion.div
              className="modal-panel-ui"
              role="dialog"
              aria-modal="true"
              aria-labelledby="pay-bill-modal-title"
              variants={modalPanelBottom}
              initial="hidden"
              animate="visible"
              exit="hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-body p-4 pb-5">
                <div className="mx-auto rounded-pill bg-secondary bg-opacity-10 mb-3" style={{ width: 40, height: 5 }} />
                <h5 id="pay-bill-modal-title" className="modal-title text-start mb-4 fs-2 fw-semibold">
                  Pay Your Bill
                </h5>
                <div className="d-grid gap-3 mb-2">
                  <motion.button
                    type="button"
                    className="modal-btn fs-5 py-3"
                    onClick={splitTheBill}
                    whileTap={{ scale: 0.98 }}
                  >
                    Split The Bill
                  </motion.button>
                  <motion.button
                    type="button"
                    className="modal-btn fs-5 py-3"
                    onClick={payFullBill}
                    whileTap={{ scale: 0.98 }}
                  >
                    Pay Full Bill
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
