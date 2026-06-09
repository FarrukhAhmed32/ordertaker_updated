import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import logo from '../assets/img/logo.png'
import footer_logo from '../assets/img/footer_logo.png'
import { useSession } from '../context/SessionContext'
import { fadeUpItem, staggerContainer } from '../motion/variants'

export const Login = () => {
  const navigate = useNavigate()
  const { customerName, ensureSession } = useSession()

  const [apiError, setApiError] = useState('')
  const [isActionLocked, setIsActionLocked] = useState(false)

  useEffect(() => {
    // optional warm session
    ensureSession({
      customerName: customerName || 'Walkin Guest',
    }).catch(() => {})
  }, [ensureSession, customerName])

  const goTo = async (path) => {
    setApiError('')
    setIsActionLocked(true)

    try {
      await ensureSession({
        customerName: customerName || 'Walkin Guest',
      })

      navigate(path)
    } catch (e) {
      const message =
        e instanceof Error ? e.message : 'Could not load request'

      setApiError(message)
      setIsActionLocked(false)
    }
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

        <motion.h1 className="mb-5 display-6 fw-medium" variants={fadeUpItem}>
          BBQ Tonight - Clifton
        </motion.h1>

        {apiError && (
          <p className="text-danger small mt-2 mb-0 text-start">
            {apiError}
          </p>
        )}

        <motion.div
          className="d-flex flex-column mb-5 gap-2"
          variants={fadeUpItem}
        >
          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
            <button
              type="button"
              className="btn login-btn w-100 text-decoration-none"
              onClick={() => goTo('/order_menu')}
              disabled={isActionLocked}
            >
              View Menu
            </button>
          </motion.div>

          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
            {/* <button
              type="button"
              className="btn login-btn w-100 text-decoration-none"
              onClick={() => goTo('/pay_bill')}
              disabled={isActionLocked}
            >
              Pay the Bill
            </button> */}
          </motion.div>
        </motion.div>

        <motion.footer
          className="d-flex justify-content-center text-secondary align-items-center flex-wrap gap-1"
          variants={fadeUpItem}
        >
          <span>Powered by</span>

          <motion.img
            src={footer_logo}
            alt="Powered by logo"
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