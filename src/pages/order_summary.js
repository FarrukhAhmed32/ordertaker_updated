import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import backIcon from '../assets/img/back.png';
import placeholderImg from '../assets/img/product-1.png';
import { useCart } from '../context/CartContext';
import { useSession } from '../context/SessionContext';
import { fetchTransactionDetail, placeDraftOrder } from '../services/retaleApi';
import { modalBackdrop, modalPanel, fadeUpItem, staggerContainer } from '../motion/variants';

function toNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function buildOrderUrl(transactionId, businessId) {
  if (transactionId == null) return '';
  const origin = window.location.origin;
  const params = new URLSearchParams({ transaction_id: String(transactionId) });
  if (businessId != null) params.set('business_id', String(businessId));
  return `${origin}/react/order_summary?${params.toString()}`;
}

function mapCartLineToDraftItem(line) {
  return {
    variation_id: line.variation_id,
    quantity: line.quantity,
    ...(line.note ? { note: line.note } : {}),
    modifiers: (line.modifiers || []).map((modifier) => ({
      variation_id: modifier.variation_id,
      quantity: modifier.quantity,
    })),
  };
}

function parsePlacedTotals(draftResponse) {
  const root = draftResponse || {};
  const source = root?.data || root?.result || root;
  return {
    subtotal: toNumber(source.sub_total ?? source.subtotal),
    tax: toNumber(source.tax ?? source.total_tax),
    total: toNumber(source.total ?? source.final_total ?? source.total_before_tax),
  };
}

function parseTransactionDetail(transactionResponse) {
  const source =
    transactionResponse?.data ||
    transactionResponse?.result ||
    transactionResponse?.transaction ||
    transactionResponse;

  const lines = source?.sell_lines || source?.lines || [];
  const payments = source?.payment_lines || source?.payments || [];

  return {
    id: source?.id ?? source?.transaction_id ?? null,
    invoiceNo: source?.invoice_no ?? source?.invoiceNo ?? '',
    status: source?.status ?? '',
    transactionDate: source?.transaction_date ?? source?.created_at_local ?? source?.created_at ?? '',
    contactName: source?.contact?.name ?? source?.display_name ?? source?.customer_name ?? '',
    contactNo: source?.contact?.mobile ?? source?.display_mobile ?? source?.contact_no ?? '',
    locationName: source?.location?.name ?? '',
    subtotal: toNumber(source?.total_before_tax),
    tax: toNumber(source?.tax_amount),
    posCharge: toNumber(source?.additional_expense_value_1),
    total: toNumber(source?.final_total ?? source?.total),
    lines: Array.isArray(lines) ? lines : [],
    payments: Array.isArray(payments) ? payments : [],
  };
}

export const OrderSummary = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { items, setLineQuantity, totals, clearCart } = useCart();
  const { session, ensureSession, contactNo, customerName, setContactInfo } = useSession();
  const [showModal, setShowModal] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [loadingExistingOrder, setLoadingExistingOrder] = useState(false);
  const [placeError, setPlaceError] = useState('');
  const [fetchError, setFetchError] = useState('');
  const [savedContactNo, setSavedContactNo] = useState(contactNo || '');
  const [savedCustomerName, setSavedCustomerName] = useState(customerName || '');
  const [lastPlaced, setLastPlaced] = useState(null);
  const fetchedTxIdsRef = useRef(new Set());
  const loadingTxIdRef = useRef(null);

  const increaseQuantity = (lineId, current) => {
    setLineQuantity(lineId, current + 1);
  };

  const decreaseQuantity = (lineId, current) => {
    setLineQuantity(lineId, current - 1);
  };

  const lineUnitTotal = (line) => (
    (toNumber(line.unit_price) + (line.modifiers || []).reduce((sum, modifier) => (
      sum + (toNumber(modifier.unit_price) * toNumber(modifier.quantity))
    ), 0))
  );

  const contactReady = useMemo(() => String(savedContactNo || '').trim().length >= 10, [savedContactNo]);
  const query = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const requestedTransactionId = query.get('transaction_id');
  const requestedBusinessId = query.get('business_id');
  const activeBusinessId = toNumber(session?.businessId || requestedBusinessId || null, null);

  useEffect(() => {
    let ignore = false;
    async function loadByQuery() {
      if (!requestedTransactionId) return;
      const txIdKey = String(requestedTransactionId);
      if (loadingTxIdRef.current === txIdKey) return;
      if (fetchedTxIdsRef.current.has(txIdKey)) return;

      loadingTxIdRef.current = txIdKey;
      setLoadingExistingOrder(true);
      setFetchError('');
      try {
        const activeSession = session || (await ensureSession());
        const txRaw = await fetchTransactionDetail({
          token: activeSession.accessToken,
          businessId: toNumber(requestedBusinessId, activeSession.businessId),
          transactionId: requestedTransactionId,
        });
        const detail = parseTransactionDetail(txRaw);
        if (ignore) return;
        fetchedTxIdsRef.current.add(txIdKey);
        setLastPlaced({
          transactionId: detail.id ?? requestedTransactionId,
          totals: {
            subtotal: detail.total,
            tax: 0,
            total: detail.total,
          },
          detail,
        });
      } catch (error) {
        if (ignore) return;
        setFetchError(error instanceof Error ? error.message : 'Could not load order');
      } finally {
        loadingTxIdRef.current = null;
        if (!ignore) setLoadingExistingOrder(false);
      }
    }
    loadByQuery();
    return () => {
      ignore = true;
    };
  }, [ensureSession, requestedBusinessId, requestedTransactionId, session]);

  const placeOrder = async () => {
    if (!items.length || placingOrder) return;
    if (!contactReady) {
      setPlaceError('Please enter a valid contact number before placing order.');
      return;
    }

    setPlacingOrder(true);
    setPlaceError('');
    try {
      const activeSession = session || (await ensureSession());
      if (!activeSession?.accessToken) throw new Error('Session token is missing');
      setContactInfo(savedContactNo, savedCustomerName || 'Walkin Guest');

      const draftPayload = await placeDraftOrder({
        token: activeSession.accessToken,
        businessId: activeSession.businessId,
        locationId: activeSession.locationId,
        contactNo: savedContactNo,
        customerName: savedCustomerName || 'Walkin Guest',
        items: items.map(mapCartLineToDraftItem),
      });

      const transactionId =
        draftPayload?.transaction_id ??
        draftPayload?.data?.transaction_id ??
        draftPayload?.result?.transaction_id;

      let txDetail = null;
      if (transactionId != null) {
        const txIdKey = String(transactionId);
        const txRaw = await fetchTransactionDetail({
          token: activeSession.accessToken,
          businessId: activeSession.businessId,
          transactionId,
        });
        txDetail = parseTransactionDetail(txRaw);
        fetchedTxIdsRef.current.add(txIdKey);
      }

      setLastPlaced({
        transactionId,
        totals: parsePlacedTotals(draftPayload),
        detail: txDetail,
      });
      navigate(
        `/order_summary?transaction_id=${encodeURIComponent(transactionId)}&business_id=${encodeURIComponent(activeSession.businessId)}`,
        { replace: true }
      );
      setShowModal(true);
      clearCart();
    } catch (error) {
      setPlaceError(error instanceof Error ? error.message : 'Could not place order');
    } finally {
      setPlacingOrder(false);
    }
  };

  const modalOK = () => {
    setShowModal(false);
  };

  const goBack = () => {
    navigate('/order_menu');
  };

  const subtotal = Number.isFinite(totals.subtotal) ? totals.subtotal : 0;
  const tax = Number.isFinite(totals.tax) ? totals.tax : 0;
  const total = Number.isFinite(totals.total) ? totals.total : 0;
  const hasCartItems = items.length > 0;
  const orderUrl = lastPlaced?.transactionId != null ? buildOrderUrl(lastPlaced.transactionId, activeBusinessId) : '';

  const detail = lastPlaced?.detail || null;
  const detailLines = Array.isArray(detail?.lines) ? detail.lines : [];
  const detailPayments = Array.isArray(detail?.payments) ? detail.payments : [];

  return (
    <>
      <motion.div
        className="summary-theme-header d-flex align-items-center position-relative my-4 px-2"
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
        <h1 className="summary-theme-title display-6 fw-semibold mb-0 mx-auto">Order Summary</h1>
      </motion.div>

      {!hasCartItems ? (
        <div
          className="container px-3 text-center"
          style={{
            paddingTop: loadingExistingOrder ? '24px' : 0,
            paddingBottom: lastPlaced ? 0 : '120px',
          }}
        >
          {loadingExistingOrder ? (
            <p className="text-secondary mb-0">Loading order...</p>
          ) : lastPlaced ? (
            null
          ) : (
            <>
              <p className="text-secondary mb-4">Your cart is empty. Add something delicious from the menu.</p>
              <motion.button
                type="button"
                className="btn login-btn px-4"
                onClick={() => navigate('/order_menu')}
                whileTap={{ scale: 0.98 }}
              >
                Browse menu
              </motion.button>
            </>
          )}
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
                    {(item.modifiers || []).length > 0 && (
                      <div className="small text-secondary mb-1">
                        {item.modifiers.map((modifier) => (
                          <div key={modifier.variation_id}>
                            {modifier.quantity} x {modifier.name} (+Rs.{modifier.unit_price})
                          </div>
                        ))}
                      </div>
                    )}
                    {item.note && <div className="small text-secondary mb-1">Note: {item.note}</div>}
                    <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
                      <span className="fw-bold">Rs.{lineUnitTotal(item)}</span>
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

          <motion.div className="card border-0 shadow-sm mb-3 product-order-summary-card" variants={fadeUpItem}>
            <div className="card-body p-3">
              <div className="fw-semibold mb-2">Customer details</div>
              <label htmlFor="customer-phone" className="form-label small mb-1">
                Contact No
              </label>
              <input
                id="customer-phone"
                className="form-control mb-2"
                placeholder="03001234567"
                value={savedContactNo}
                onChange={(e) => setSavedContactNo(e.target.value)}
              />
              <label htmlFor="customer-name" className="form-label small mb-1">
                Customer Name
              </label>
              <input
                id="customer-name"
                className="form-control"
                placeholder="Walkin Guest"
                value={savedCustomerName}
                onChange={(e) => setSavedCustomerName(e.target.value)}
              />
            </div>
          </motion.div>

          {placeError && (
            <div className="alert alert-danger py-2 small" role="alert">
              {placeError}
            </div>
          )}
        </motion.div>
      )}

      {hasCartItems && (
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
            onClick={() => {
              placeOrder();
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                placeOrder();
              }
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {placingOrder ? 'Placing...' : 'Place Order'}
          </motion.div>
        </motion.div>
      )}

      {fetchError && (
        <div className="container px-3 mt-2">
          <div className="alert alert-danger py-2 small mb-0">{fetchError}</div>
        </div>
      )}

      {lastPlaced && (
        <div className="container px-3 mt-3 mb-5 pb-5">
          <div className="card border-0 shadow-sm product-order-summary-card">
            <div className="card-body">

            {orderUrl && (
                <details className="order-section" open>
                  <summary className="order-section-summary">Scan to Open Order</summary>
                  <div className="order-section-body">
                    <div className="d-flex flex-column align-items-center gap-3">
                      <div className="p-2 bg-white border rounded-3">
                        <QRCodeSVG value={orderUrl} size={180} includeMargin level="H" />
                      </div>
                    </div>
                  </div>
                </details>
              )}

              <details className="order-section mb-2" open>
                <summary className="order-section-summary">Overview</summary>
                <div className="order-section-body">
                  <div className="d-flex justify-content-between small mb-1">
                    <span>Transaction ID</span>
                    <span className="fw-semibold">#{lastPlaced.transactionId || '-'}</span>
                  </div>
                  <div className="d-flex justify-content-between small mb-1">
                    <span>Status</span>
                    <span className="fw-semibold text-capitalize">{detail?.status || 'draft'}</span>
                  </div>
                  <div className="d-flex justify-content-between small mb-1">
                    <span>Date/Time</span>
                    <span className="fw-semibold">{detail?.transactionDate || '-'}</span>
                  </div>
                  <div className="d-flex justify-content-between small mb-1">
                    <span>Customer</span>
                    <span className="fw-semibold">{detail?.contactName || savedCustomerName || '-'}</span>
                  </div>
                  <div className="d-flex justify-content-between small mb-1">
                    <span>Mobile</span>
                    <span className="fw-semibold">{detail?.contactNo || savedContactNo || '-'}</span>
                  </div>
                  <div className="d-flex justify-content-between small">
                    <span>Location</span>
                    <span className="fw-semibold">{detail?.locationName || '-'}</span>
                  </div>
                </div>
              </details>

              <details className="order-section mb-2" open>
                <summary className="order-section-summary">Ordered Items ({detailLines.length})</summary>
                <div className="order-section-body">
                  {detailLines.length === 0 && (
                    <p className="small text-secondary mb-0">No line items available.</p>
                  )}
                  {detailLines.map((line, idx) => {
                    const quantity = toNumber(line?.quantity, 1);
                    const unitPrice = toNumber(line?.unit_price_inc_tax ?? line?.unit_price, 0);
                    const productName =
                      line?.product?.name ||
                      line?.product_name ||
                      line?.name ||
                      line?.variations?.name ||
                      line?.variation_name ||
                      'Item';
                    const variationName = line?.variations?.name || line?.variation_name || '';
                    const lineModifiers = Array.isArray(line?.modifiers) ? line.modifiers : [];

                    return (
                      <div key={`${line?.id || idx}`} className="border rounded-3 p-2 mb-2 bg-white">
                        <div className="d-flex justify-content-between align-items-start gap-2">
                          <div>
                            <div className="fw-semibold small">{productName}</div>
                            {variationName ? <div className="text-secondary small">{variationName}</div> : null}
                          </div>
                          <div className="small fw-semibold">PKR {(quantity * unitPrice).toFixed(2)}</div>
                        </div>
                        <div className="small text-secondary mt-1">
                          Qty: {quantity} x PKR {unitPrice.toFixed(2)}
                        </div>
                        {line?.sell_line_note && (
                          <div className="small text-secondary mt-1">Note: {line.sell_line_note}</div>
                        )}
                        {lineModifiers.length > 0 && (
                          <div className="small mt-2">
                            <div className="fw-semibold">Modifiers</div>
                            {lineModifiers.map((modifier, mIdx) => (
                              <div key={`${modifier?.id || mIdx}`} className="text-secondary">
                                {(modifier?.quantity || 1)} x {modifier?.product?.name || modifier?.name || 'Modifier'}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </details>

              <details className="order-section mb-2">
                <summary className="order-section-summary">Charges</summary>
                <div className="order-section-body">
                  <div className="d-flex justify-content-between small mb-1">
                    <span>Sub Total</span>
                    <span>PKR {(detail?.subtotal ?? lastPlaced.totals.subtotal).toFixed(2)}</span>
                  </div>
                  <div className="d-flex justify-content-between small mb-1">
                    <span>Tax</span>
                    <span>PKR {(detail?.tax ?? lastPlaced.totals.tax).toFixed(2)}</span>
                  </div>
                  {(detail?.posCharge || 0) > 0 && (
                    <div className="d-flex justify-content-between small mb-1">
                      <span>POS Charge</span>
                      <span>PKR {detail.posCharge.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="divider my-2" />
                  <div className="d-flex justify-content-between fw-semibold">
                    <span>Total</span>
                    <span>PKR {(detail?.total ?? lastPlaced.totals.total).toFixed(2)}</span>
                  </div>
                </div>
              </details>

              <details className="order-section mb-2">
                <summary className="order-section-summary">Payments ({detailPayments.length})</summary>
                <div className="order-section-body">
                  {detailPayments.length === 0 ? (
                    <p className="small text-secondary mb-0">No payments recorded yet.</p>
                  ) : (
                    detailPayments.map((payment, idx) => (
                      <div key={`${payment?.id || idx}`} className="d-flex justify-content-between small mb-1">
                        <span className="text-capitalize">{payment?.method || payment?.payment_method || 'Payment'}</span>
                        <span>PKR {toNumber(payment?.amount).toFixed(2)}</span>
                      </div>
                    ))
                  )}
                </div>
              </details>

              
            </div>
          </div>
        </div>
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
                <p className="text-secondary small mb-4">
                  Transaction #{lastPlaced?.transactionId || '-'} created.
                </p>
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
