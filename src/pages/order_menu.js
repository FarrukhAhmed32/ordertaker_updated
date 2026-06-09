import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import backIcon from '../assets/img/back.png'
import searchIcon from '../assets/img/search.png'
import logo from '../assets/img/logo.png'
// import placeholderImg from '../assets/img/product-1.png'
import { useSession } from '../context/SessionContext'
import { useCart } from '../context/CartContext'
import { fadeUpItem, staggerContainer } from '../motion/variants'

const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
  exit: { opacity: 0, transition: { duration: 0.2 } },
}

const cardVariants = {
  hidden: { opacity: 0, y: 14, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
}

export const OrderMenu = () => {
  const navigate = useNavigate()
  const {
    ensureSession,
    loading,
    error,
    refreshSession,
    categories,
    products,
    businessName,
    locationName,
    locationLandmark,
    brandLogoUrl,
  } = useSession()
  const { totals } = useCart()
  const [activeTab, setActiveTab] = useState('all')
  const [filteredItems, setFilteredItems] = useState([])

  const tabs = useMemo(() => {
    const fromApi = (categories || []).map((c) => ({ key: c.id, label: c.name }))
    return [{ key: 'all', label: 'All Items' }, ...fromApi]
  }, [categories])

  useEffect(() => {
    ensureSession().catch(() => {})
  }, [ensureSession])

  useEffect(() => {
    if (activeTab === 'all') {
      setFilteredItems(products || [])
      return
    }
    setFilteredItems((products || []).filter((item) => item.category === activeTab))
  }, [activeTab, products])

  useEffect(() => {
    if (tabs.length && !tabs.some((t) => t.key === activeTab)) {
      setActiveTab('all')
    }
  }, [tabs, activeTab])

  const openProductDetail = (item) => {
    sessionStorage.setItem('selectedProduct', JSON.stringify(item))
    navigate('/product')
  }

  const goBack = () => {
    navigate('/')
  }

  const headerLogoSrc = brandLogoUrl || logo

  return (
    <>
      <motion.div
        className="menu-header"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45 }}
      >
        <div className="d-flex justify-content-between pt-3 px-3">
          <motion.button
            type="button"
            className="btn menu-header-btn"
            onClick={goBack}
            whileTap={{ scale: 0.95 }}
          >
            <img src={backIcon} alt="" />
          </motion.button>
          <motion.button type="button" className="btn menu-header-btn" whileTap={{ scale: 0.95 }}>
            <img src={searchIcon} alt="" />
          </motion.button>
        </div>

        <motion.div
          className="menu-header-logo ms-3"
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.15, type: 'spring', stiffness: 260, damping: 22 }}
        >
          <img src={headerLogoSrc} alt="" className="menu-logo" onError={(e) => { e.target.src = logo }} />
        </motion.div>
      </motion.div>

      <motion.div
        className="container mt-5"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.h1 className="fw-semibold" variants={fadeUpItem}>
          {businessName || 'Menu'}
        </motion.h1>
        <motion.p className="text-secondary mb-0" variants={fadeUpItem}>
          {[locationName, locationLandmark].filter(Boolean).join(' · ') || 'Browse and add to your cart.'}
        </motion.p>
      </motion.div>

      {error && (
        <div className="container mt-3">
          <div className="alert alert-danger py-2 small mb-2 d-flex flex-column gap-2">
            <span>{error}</span>
            <button type="button" className="btn btn-sm btn-outline-danger align-self-start" onClick={() => refreshSession()}>
              Retry
            </button>
          </div>
        </div>
      )}

      {loading && !products.length && (
        <div className="container mt-3 text-secondary small">Loading menu…</div>
      )}

      <motion.div
        className="menu-tabs-container"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.35 }}
      >
        <div className="menu-tabs">
          {tabs.map((tab) => (
            <motion.button
              key={tab.key}
              type="button"
              className={`menu-tab ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
              whileTap={{ scale: 0.97 }}
              layout
            >
              {tab.label}
            </motion.button>
          ))}
        </div>
      </motion.div>

      <div className="container mt-4 pb-5 mb-5">
        <motion.h2
          key={activeTab}
          className="menu-category-title"
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          {tabs.find((t) => t.key === activeTab)?.label?.toUpperCase() || activeTab.toUpperCase()}
        </motion.h2>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            className="row"
            variants={listVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {!loading && filteredItems.length > 0 ? (
              filteredItems.map((item, index) => (
                <motion.div
                  className="col-6 mb-4"
                  key={`${activeTab}-${item.product_id}-${item.variation_id}-${index}`}
                  variants={cardVariants}
                >
                  <div
                    className="menu-item-card"
                    onClick={() => openProductDetail(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        openProductDetail(item)
                      }
                    }}
                  >
                    {/* <img
                      src={item.image || placeholderImg}
                      alt={item.name}
                      className="img-fluid mb-2"
                      loading="lazy"
                      onError={(e) => {
                        e.target.onerror = null
                        e.target.src = placeholderImg
                      }}
                    /> */}
                    <div className="menu-item-no-image mb-2 d-flex align-items-center justify-content-center">
  <span className="text-muted small">No Image</span>
</div>
                    <h5 className="item-title">{item.name}</h5>
                    <p className="item-description">{item.description || item.categoryName}</p>
                    <p className="item-price mb-0">{item.price} PKR</p>
                  </div>
                </motion.div>
              ))
            ) : (
              <motion.div
                className="col-12 text-center py-5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <h4 className="text-muted">{loading ? 'Loading…' : 'No items in this category'}</h4>
                {!loading && (
                  <p className="text-secondary small mt-2">Try another category or pull to refresh later.</p>
                )}
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* <div className="bottom-cart-button">
        <motion.button
          type="button"
          className="btn btn-cart w-100 py-3"
          onClick={() => navigate('/order_summary')}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
        >
          {totals.count > 0 ? `View Cart (${totals.count})` : 'View Cart'}
        </motion.button>
      </div> */}
    </>
  )
}
