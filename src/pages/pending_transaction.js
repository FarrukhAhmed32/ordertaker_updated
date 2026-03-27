import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import backIcon from '../assets/img/back.png';
import logo from '../assets/img/logo.png';
import { modalBackdrop, modalPanelBottom, fadeUpItem, staggerContainer } from '../motion/variants';

export const PendingTransaction = () => {
  const navigate = useNavigate();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [rating, setRating] = useState(3.5);
  const [feedback, setFeedback] = useState({
    food_drink: '',
    service: '',
    ambiance: '',
    value: '',
    reason: '',
  });

  const phoneNumber = '+92 330 7362889';

  const handleRatingChange = (newRating) => {
    setRating(newRating);
  };

  const handleFeedbackChange = (field, value) => {
    setFeedback((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const checkStatus = () => {
    setShowPaymentModal(true);
  };

  const closePaymentModal = () => {
    setShowPaymentModal(false);
  };

  const doneRating = () => {
    closePaymentModal();
    setShowFeedbackModal(true);
  };

  const closeFeedbackModal = () => {
    setShowFeedbackModal(false);
  };

  const submitFeedback = () => {
    closeFeedbackModal();
    navigate('/');
  };

  const goBack = () => {
    navigate('/payment_method');
  };

  const renderStars = () => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 1; i <= 5; i += 1) {
      const filled = i <= fullStars || (i === fullStars + 1 && hasHalfStar);
      stars.push(
        <motion.span
          key={i}
          className="star-rating-star"
          role="button"
          tabIndex={0}
          onClick={() => handleRatingChange(i)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleRatingChange(i);
          }}
          style={{
            fontSize: '2rem',
            color: filled ? '#ffc107' : '#ddd',
            cursor: 'pointer',
            display: 'inline-block',
          }}
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.92 }}
          aria-label={`Rate ${i} stars`}
        >
          ★
        </motion.span>
      );
    }
    return stars;
  };

  const categories = [
    { key: 'food_drink', label: 'Food And Drink' },
    { key: 'service', label: 'Service' },
    { key: 'ambiance', label: 'Ambiance' },
    { key: 'value', label: 'Value For Money' },
  ];

  const options = ['excellent', 'good', 'fair', 'poor'];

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
        <h1 className="display-6 fw-medium mb-0 mx-auto">Pending Transaction</h1>
      </motion.div>

      <motion.div
        className="container text-center px-3"
        style={{ minHeight: '55vh', alignContent: 'center' }}
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.p className="fs-2 fw-medium mb-3" variants={fadeUpItem}>
          Raast payment request <br /> was sent to:
        </motion.p>
        <motion.p
          className="fs-2 fw-bold red-text mb-3"
          variants={fadeUpItem}
          animate={{ opacity: [1, 0.85, 1] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          {phoneNumber}
        </motion.p>
        <motion.p className="text-secondary mb-0" variants={fadeUpItem}>
          Please use your mobile banking to <br /> pay the amount
        </motion.p>
      </motion.div>

      <div className="container px-4 pb-5">
        <motion.button
          type="button"
          className="modal-btn text-center py-3 fs-5 w-100"
          onClick={checkStatus}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
        >
          Check Status
        </motion.button>
      </div>

      <AnimatePresence>
        {showPaymentModal && (
          <motion.div
            className="modal-backdrop-ui modal-backdrop-bottom"
            role="presentation"
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={closePaymentModal}
          >
            <motion.div
              className="modal-panel-ui"
              role="dialog"
              aria-modal="true"
              aria-labelledby="payment-success-title"
              variants={modalPanelBottom}
              initial="hidden"
              animate="visible"
              exit="hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-body p-4 pb-5 text-center">
                <div className="mx-auto rounded-pill bg-secondary bg-opacity-10 mb-3" style={{ width: 40, height: 5 }} />
                <motion.h1
                  id="payment-success-title"
                  className="modal-title fw-semibold text-success mb-3"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                >
                  Payment Successful
                </motion.h1>

                <p className="fs-5 mb-4 fw-semibold">Thank you for dining with us</p>

                <motion.div
                  className="mb-4"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.1 }}
                >
                  <img src={logo} alt="" className="img-fluid" style={{ maxHeight: '80px' }} />
                </motion.div>

                <p className="fs-4 mb-3 fw-medium">
                  Share your experience at <br /> BBQ Tonight
                </p>

                <div className="d-flex justify-content-center flex-wrap gap-1 mb-4">{renderStars()}</div>

                <motion.button
                  type="button"
                  className="modal-btn text-center py-3 fs-5 w-100"
                  onClick={doneRating}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Done
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showFeedbackModal && (
          <motion.div
            className="modal-backdrop-ui modal-backdrop-bottom"
            role="presentation"
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={closeFeedbackModal}
          >
            <motion.div
              className="modal-panel-ui"
              role="dialog"
              aria-modal="true"
              aria-labelledby="feedback-modal-title"
              variants={modalPanelBottom}
              initial="hidden"
              animate="visible"
              exit="hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-body py-4 px-2 pb-5">
                <div className="mx-auto rounded-pill bg-secondary bg-opacity-10 mb-3" style={{ width: 40, height: 5 }} />
                <h3 id="feedback-modal-title" className="modal-title fw-bold mb-4 text-center">
                  Can you tell us more?
                </h3>

                <div className="container">
                  <div className="row mb-3">
                    <div className="col-4" />
                    <div className="col-2 text-center">
                      <span className="f-14">Excellent</span>
                    </div>
                    <div className="col-2 text-center">
                      <span className="f-14">Good</span>
                    </div>
                    <div className="col-2 text-center">
                      <span className="f-14">Fair</span>
                    </div>
                    <div className="col-2 text-center">
                      <span className="f-14">Poor</span>
                    </div>
                  </div>

                  {categories.map((category, rowIndex) => (
                    <motion.div
                      key={category.key}
                      className="row mb-2 align-items-center"
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 * rowIndex }}
                    >
                      <div className="col-4 fw-medium small">{category.label}</div>
                      {options.map((option) => (
                        <div key={option} className="col-2 text-center">
                          <input
                            type="radio"
                            name={category.key}
                            value={option}
                            className="form-check-input border-secondary"
                            checked={feedback[category.key] === option}
                            onChange={(e) => handleFeedbackChange(category.key, e.target.value)}
                          />
                        </div>
                      ))}
                    </motion.div>
                  ))}

                  <div className="mb-4 mt-3">
                    <label htmlFor="reason" className="form-label fw-medium">
                      Reason
                    </label>
                    <textarea
                      className="form-control rounded-3"
                      id="reason"
                      rows="4"
                      placeholder="Write down the reasons why you are satisfied/dissatisfied with the order"
                      value={feedback.reason}
                      onChange={(e) => handleFeedbackChange('reason', e.target.value)}
                    />
                  </div>

                  <motion.button
                    type="button"
                    className="modal-btn text-center py-3 fs-5 w-100"
                    onClick={submitFeedback}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Submit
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
