import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import logo from '../assets/img/logo.png'
import footer_logo from '../assets/img/footer_logo.png'
import { useSession } from '../context/SessionContext'
import { fadeUpItem, staggerContainer } from '../motion/variants'

export const Login = () => {
  const navigate = useNavigate()
  const { contactNo, customerName, setContactInfo, ensureSession } = useSession()
  const [phone, setPhone] = useState(contactNo || '')
  const [touched, setTouched] = useState(false)
  const [apiError, setApiError] = useState('')
  const [isActionLocked, setIsActionLocked] = useState(false)
  const phoneDigits = phone.replace(/\D/g, '')
  const canProceed = phoneDigits.length >= 10
  const isBlocked = !canProceed || isActionLocked

  useEffect(() => {
    // Warm token + menu in background for faster first navigation.
    ensureSession({ contactNo: contactNo || undefined }).catch(() => {})
  }, [ensureSession, contactNo])

  const persistContact = () => {
    setContactInfo(phoneDigits, customerName || 'Walkin Guest')
  }

  const handlePhoneChange = (value) => {
    // Keep number input clean for downstream APIs and scanner flows
    const cleaned = String(value || '').replace(/[^\d+]/g, '')
    setPhone(cleaned)
  }

  const goTo = async (path) => {
    setTouched(true)
    setApiError('')
    if (!canProceed) return
    setIsActionLocked(true)
    persistContact()
    if (path === '/order_menu') {
      try {
        await ensureSession({
          contactNo: phoneDigits,
          customerName: customerName || 'Walkin Guest',
        })
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Could not load menu'
        setApiError(message)
        setIsActionLocked(false)
        return
      }
    }
    navigate(path)
  }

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
            value={phone}
            onChange={(e) => handlePhoneChange(e.target.value)}
            onBlur={persistContact}
            inputMode="numeric"
            whileFocus={{ scale: 1.01 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          />
          {touched && !canProceed && (
            <p className="text-danger small mt-2 mb-0 text-start">
              Please enter a valid phone number to continue.
            </p>
          )}
          {apiError && (
            <p className="text-danger small mt-2 mb-0 text-start">{apiError}</p>
          )}
        </motion.div>

        <motion.div
          className="d-flex flex-column mb-5 gap-2"
          variants={fadeUpItem}
        >
          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
            <button
              type="button"
              className={`btn login-btn w-100 text-decoration-none ${isBlocked ? 'is-blocked' : ''}`}
              aria-disabled={isBlocked}
              onClick={() => goTo('/order_menu')}
              disabled={isActionLocked}
            >
              View Menu
            </button>
          </motion.div>
          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
            <button
              type="button"
              className={`btn login-btn w-100 text-decoration-none ${isBlocked ? 'is-blocked' : ''}`}
              aria-disabled={isBlocked}
              onClick={() => goTo('/pay_bill')}
              disabled={isActionLocked}
            >
              Pay the Bill
            </button>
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
