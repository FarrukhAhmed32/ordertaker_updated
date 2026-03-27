import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import backIcon from '../assets/img/back.png';
import raastIcon from '../assets/img/raast.png';
import visaIcon from '../assets/img/visa.png';
import footerLogo from '../assets/img/footer_logo.png';
import { modalBackdrop, modalPanelBottom, fadeUpItem, staggerContainer } from '../motion/variants';

export const PaymentMethod = () => {
  const navigate = useNavigate();
  const [selectedPayment, setSelectedPayment] = useState('raast');
  const [showTipModal, setShowTipModal] = useState(false);
  const [selectedTip, setSelectedTip] = useState(300);

  const subtotal = 2000;
  const posCharge = 1;
  const total = subtotal + posCharge;

  const tipOptions = [100, 300, 500];

  const handleTipSelection = (tip) => {
    setSelectedTip(tip);
  };

  const handleCustomTip = () => {
    const customTip = prompt('Enter custom tip amount:');
    if (customTip && !isNaN(customTip)) {
      setSelectedTip(parseInt(customTip, 10));
    }
  };

  const handleNoTip = () => {
    setSelectedTip(0);
  };

  const calculateFinalAmount = () => {
    return total + selectedTip;
  };

  const openTipModal = () => {
    setShowTipModal(true);
  };

  const closeTipModal = () => {
    setShowTipModal(false);
  };

  const confirmPayment = () => {
    closeTipModal();
    navigate('/pending_transaction');
  };

  const goBack = () => {
    navigate('/pay_bill');
  };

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
        <h1 className="display-6 fw-medium mb-0 mx-auto">Payment Method</h1>
      </motion.div>

      <motion.div
        className="container px-4 mt-4"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={fadeUpItem}>
          <motion.div
            role="button"
            tabIndex={0}
            onClick={() => setSelectedPayment('raast')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') setSelectedPayment('raast');
            }}
            className={`card rounded-3 shadow-sm p-3 payment-method-card mb-0 ${
              selectedPayment === 'raast' ? 'is-selected' : ''
            }`}
            whileTap={{ scale: 0.99 }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center">
                <input
                  className="form-check-input me-2"
                  type="radio"
                  name="paymentMethod"
                  id="raastPayment"
                  checked={selectedPayment === 'raast'}
                  onChange={() => setSelectedPayment('raast')}
                />
                <label className="form-check-label fs-5 mb-0" htmlFor="raastPayment">
                  Raast
                </label>
              </div>
              <div>
                <img src={raastIcon} alt="" height="25" />
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      <motion.div className="container px-4 mt-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <motion.div
          role="button"
          tabIndex={0}
          onClick={() => setSelectedPayment('card')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') setSelectedPayment('card');
          }}
          className={`card rounded-3 shadow-sm p-3 payment-method-card ${
            selectedPayment === 'card' ? 'is-selected' : ''
          }`}
          whileTap={{ scale: 0.99 }}
        >
          <div className="d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center">
              <input
                className="form-check-input me-2"
                type="radio"
                name="paymentMethod"
                id="cardPayment"
                checked={selectedPayment === 'card'}
                onChange={() => setSelectedPayment('card')}
              />
              <label className="form-check-label fs-5 mb-0" htmlFor="cardPayment">
                Card
              </label>
            </div>
            <div>
              <img src={visaIcon} alt="" height="25" />
            </div>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        className="container px-4 mt-5"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.4 }}
      >
        <div className="d-flex justify-content-between align-items-center mb-2">
          <p className="fs-5 mb-0 fw-semibold">Sub Total</p>
          <p className="fs-5 mb-0 fw-semibold">Rs. {subtotal}</p>
        </div>
        <div className="d-flex justify-content-between align-items-center mb-2">
          <p className="fs-5 mb-0">POS Charge</p>
          <p className="fs-5 mb-0">Rs. {posCharge}</p>
        </div>
        <p className="text-muted mb-4" style={{ fontSize: '0.9rem' }}>
          This POS charge helps us offer faster payments, easy bill splitting, and digital receipts sent straight to you. As
          soon as your payment is confirmed, our team is notified, so you don&apos;t have to wait. This charge won&apos;t
          apply if you prefer to pay using the card machine.
        </p>
        <div className="d-flex justify-content-between align-items-center">
          <p className="fs-3 fw-bold mb-0">Total</p>
          <p className="fs-3 fw-bold mb-0">Rs. {total}</p>
        </div>
      </motion.div>

      <motion.div
        className="d-flex justify-content-center text-secondary align-items-center mt-5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        Pay securely with
        <img src={footerLogo} alt="" className="ms-2" />
      </motion.div>

      <div className="container px-5 my-5 text-center">
        <p className="text-secondary small">
          I accept the General terms of use and the Privacy Policy and can start using retale now.
        </p>
      </div>

      <div className="container px-4 pb-5">
        <motion.button
          type="button"
          className="modal-btn text-center py-3 fs-5 w-100"
          onClick={openTipModal}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
        >
          Confirm
        </motion.button>
      </div>

      <AnimatePresence>
        {showTipModal && (
          <motion.div
            className="modal-backdrop-ui modal-backdrop-bottom"
            role="presentation"
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={closeTipModal}
          >
            <motion.div
              className="modal-panel-ui"
              role="dialog"
              aria-modal="true"
              aria-labelledby="tip-modal-title"
              variants={modalPanelBottom}
              initial="hidden"
              animate="visible"
              exit="hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-body p-4 pb-5">
                <div className="mx-auto rounded-pill bg-secondary bg-opacity-10 mb-3" style={{ width: 40, height: 5 }} />
                <h3 id="tip-modal-title" className="modal-title fw-bold mb-2">
                  Say thanks with a tip
                </h3>
                <p className="text-secondary small mb-4">Optional — your team appreciates it.</p>

                <div className="container px-0">
                  <div className="row g-2">
                    {tipOptions.map((tip) => (
                      <div key={tip} className="col-4">
                        <motion.button
                          type="button"
                          className={`btn rounded-3 py-4 w-100 tip-option-btn ${
                            selectedTip === tip ? 'btn-primary' : 'btn-outline-secondary'
                          }`}
                          onClick={() => handleTipSelection(tip)}
                          whileTap={{ scale: 0.97 }}
                        >
                          Rs. {tip}
                        </motion.button>
                      </div>
                    ))}
                  </div>

                  <div className="row g-2 mt-1">
                    <div className="col-6">
                      <motion.button
                        type="button"
                        className="btn btn-outline-secondary rounded-3 px-2 py-3 w-100 tip-option-btn"
                        onClick={handleCustomTip}
                        whileTap={{ scale: 0.97 }}
                      >
                        Custom Tip
                      </motion.button>
                    </div>
                    <div className="col-6">
                      <motion.button
                        type="button"
                        className={`btn rounded-3 px-2 py-3 w-100 tip-option-btn ${
                          selectedTip === 0 ? 'btn-primary' : 'btn-outline-secondary'
                        }`}
                        onClick={handleNoTip}
                        whileTap={{ scale: 0.97 }}
                      >
                        No Tip
                      </motion.button>
                    </div>
                  </div>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-2 mt-4">
                  <p className="fs-5 mb-0 fw-semibold">Sub Total</p>
                  <p className="fs-5 mb-0 fw-semibold">Rs. {total}</p>
                </div>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <p className="fs-5 mb-0">Tip</p>
                  <p className="fs-5 mb-0">Rs. {selectedTip}</p>
                </div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <p className="fs-3 fw-bold mb-0">You&apos;re Paying</p>
                  <p className="fs-3 fw-bold mb-0">Rs. {calculateFinalAmount()}</p>
                </div>

                <motion.button
                  type="button"
                  className="modal-btn text-center py-3 fs-5 w-100"
                  onClick={confirmPayment}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Pay With {selectedPayment === 'raast' ? 'Raast' : 'Card'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
