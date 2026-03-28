import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import backIcon from '../assets/img/back.png';
import searchIcon from '../assets/img/search.png';
import logo from '../assets/img/logo.png';
import { useSession } from '../context/SessionContext';
import { fetchTransactionDetail } from '../services/retaleApi';

function pickLatestTransaction(payload) {
  const root = payload?.data || payload?.result || payload;
  const rows = Array.isArray(root) ? root : Array.isArray(root?.data) ? root.data : [root];
  const valid = rows.filter((row) => row && typeof row === 'object');
  if (!valid.length) return null;
  return [...valid].sort((a, b) => {
    const aDate = new Date(a?.transaction_date || a?.created_at || 0).getTime();
    const bDate = new Date(b?.transaction_date || b?.created_at || 0).getTime();
    if (aDate !== bDate) return bDate - aDate;
    return Number(b?.id || 0) - Number(a?.id || 0);
  })[0];
}

export const PayBill = () => {
  const navigate = useNavigate();
  const { ensureSession, contactNo } = useSession();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    async function redirectToOrderSummary() {
      setLoading(true);
      setError('');
      try {
        const activeSession = await ensureSession({ contactNo });
        const txRaw = await fetchTransactionDetail({
          token: activeSession.accessToken,
          businessId: activeSession.businessId,
          contactNo: contactNo || activeSession.contactNo,
        });
        const source = pickLatestTransaction(txRaw);
        const transactionId = source?.id ?? source?.transaction_id;
        if (ignore) return;
        if (!transactionId) {
          throw new Error('No transaction found for this contact number.');
        }
        navigate(
          `/order_summary?transaction_id=${encodeURIComponent(transactionId)}&business_id=${encodeURIComponent(activeSession.businessId)}`,
          {
            replace: true,
            state: {
              preloadedTransaction: source,
            },
          }
        );
      } catch (e) {
        if (ignore) return;
        setError(e instanceof Error ? e.message : 'Could not load bill');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    redirectToOrderSummary();
    return () => {
      ignore = true;
    };
  }, [contactNo, ensureSession, navigate]);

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

      <motion.div className="container my-5 pt-3 text-center" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        {loading ? (
          <p className="text-secondary small mb-0">Loading bill...</p>
        ) : error ? (
          <>
            <p className="text-danger small mb-2">{error}</p>
            <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => window.location.reload()}>
              Retry
            </button>
          </>
        ) : (
          <p className="text-secondary small mb-0">Redirecting to order summary...</p>
        )}
      </motion.div>
    </>
  );
};
