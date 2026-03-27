import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import logo from '../assets/img/logo.png'
import footer_logo from '../assets/img/footer_logo.png'
import { fadeUpItem, staggerContainer } from '../motion/variants'

export const Login = () => {
  return (
    <main className="px-4 pt-5 pb-5 text-center login_main position-relative">
      <motion.div
        className="position-relative"
        style={{ zIndex: 1 }}
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.img
          src={logo}
          alt="logo"
          className="logo mb-4"
          variants={fadeUpItem}
        />

        <motion.h1 className="mb-3 display-6 fw-medium" variants={fadeUpItem}>
          BBQ Tonight - Clifton
        </motion.h1>

        <motion.p className="mb-2 login_table_text fw-medium" variants={fadeUpItem}>
          Table 12
        </motion.p>

        <motion.h1 className="mb-5 display-4 fw-medium" variants={fadeUpItem}>
          Welcome to the <br /> fastest way to pay
        </motion.h1>

        <motion.div className="mb-5" variants={fadeUpItem}>
          <motion.input
            type="text"
            className="form-control py-3 px-3 login-textfield rounded-4"
            placeholder="Enter your phone number here"
            whileFocus={{ scale: 1.01 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          />
        </motion.div>

        <motion.div
          className="d-flex flex-column mb-5 gap-2"
          variants={fadeUpItem}
        >
          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
            <Link to="/order_menu" className="btn login-btn w-100 text-decoration-none">
              View Menu
            </Link>
          </motion.div>
          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
            <Link to="/pay_bill" className="btn login-btn w-100 text-decoration-none">
              Pay the Bill
            </Link>
          </motion.div>
        </motion.div>

        <motion.footer
          className="d-flex justify-content-center text-secondary align-items-center flex-wrap gap-1"
          variants={fadeUpItem}
        >
          <span>Pay securely with</span>
          <motion.img
            src={footer_logo}
            alt=""
            className="ms-1"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.4 }}
          />
        </motion.footer>
      </motion.div>
    </main>
  )
}
