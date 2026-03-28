import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { mapTokenAndMenuToSession } from '../models';
import { fetchMenuCatalog, getVendorToken } from '../services/retaleApi';

const SESSION_KEY = 'qrordertaking_session_v1';
const CONTACT_KEY = 'qrordertaking_contact_v1';

const SessionContext = createContext(null);

function readStoredSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.accessToken) return null;
    if (parsed.tokenExpiry) {
      const exp = new Date(parsed.tokenExpiry).getTime();
      if (Number.isFinite(exp) && exp < Date.now() - 60_000) {
        sessionStorage.removeItem(SESSION_KEY);
        return null;
      }
    }
    if (!Array.isArray(parsed.products)) return null;
    if (!Array.isArray(parsed.categories)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredSession(session) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function readStoredContact() {
  try {
    const raw = sessionStorage.getItem(CONTACT_KEY);
    if (!raw) return { contactNo: '', customerName: '' };
    const parsed = JSON.parse(raw);
    return {
      contactNo: String(parsed?.contactNo || ''),
      customerName: String(parsed?.customerName || ''),
    };
  } catch {
    return { contactNo: '', customerName: '' };
  }
}

function writeStoredContact(contactNo, customerName) {
  sessionStorage.setItem(
    CONTACT_KEY,
    JSON.stringify({
      contactNo: String(contactNo || ''),
      customerName: String(customerName || ''),
    })
  );
}

export function SessionProvider({ children }) {
  const [session, setSession] = useState(() => readStoredSession());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const inflight = useRef(null);

  const ensureSession = useCallback(async (options = {}) => {
    const cached = readStoredSession();
    if (cached?.accessToken && Array.isArray(cached?.products)) {
      setSession(cached);
      setError(null);
      return cached;
    }

    if (inflight.current) return inflight.current;

    setLoading(true);
    setError(null);

    inflight.current = (async () => {
      try {
        const storedContact = readStoredContact();
        const contactNo = String(options.contactNo || cached?.contactNo || storedContact.contactNo || '');
        const customerName = String(
          options.customerName || cached?.customerName || storedContact.customerName || 'Walkin Guest'
        );

        const tokenPayload = await getVendorToken({ contactNo });
        const menuPayload = await fetchMenuCatalog({ token: tokenPayload.accessToken });
        const normalized = mapTokenAndMenuToSession({
          accessToken: tokenPayload.accessToken,
          menuResponse: menuPayload,
          tokenExpiry: null,
          contactNo,
          customerName,
        });
        writeStoredContact(contactNo, customerName);
        writeStoredSession(normalized);
        setSession(normalized);
        return normalized;
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Could not connect to menu';
        setError(message);
        throw e;
      } finally {
        setLoading(false);
        inflight.current = null;
      }
    })();

    return inflight.current;
  }, []);

  const refreshSession = useCallback(async () => {
    sessionStorage.removeItem(SESSION_KEY);
    setSession(null);
    return ensureSession();
  }, [ensureSession]);

  const setContactInfo = useCallback((nextContactNo, nextCustomerName) => {
    const stored = readStoredContact();
    const contactNo = String(nextContactNo || stored.contactNo || '');
    const customerName = String(nextCustomerName || stored.customerName || 'Walkin Guest');
    writeStoredContact(contactNo, customerName);

    setSession((prev) => {
      if (!prev) return prev;
      const next = { ...prev, contactNo, customerName };
      writeStoredSession(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      session,
      loading,
      error,
      ensureSession,
      refreshSession,
      categories: session?.categories ?? [],
      products: session?.products ?? [],
      businessName: session?.businessName ?? '',
      locationName: session?.locationName ?? '',
      locationLandmark: session?.locationLandmark ?? '',
      brandLogoUrl: session?.brandLogoUrl ?? null,
      businessId: session?.businessId ?? null,
      locationId: session?.locationId ?? null,
      contactNo: session?.contactNo ?? readStoredContact().contactNo,
      customerName: session?.customerName ?? readStoredContact().customerName,
      setContactInfo,
    }),
    [session, loading, error, ensureSession, refreshSession, setContactInfo]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
}
