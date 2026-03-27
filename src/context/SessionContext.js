import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { mapLoginApiResponseToSession } from '../models';
import { loginRetale } from '../services/retaleApi';

const SESSION_KEY = 'qrordertaking_session_v1';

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
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredSession(session) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function SessionProvider({ children }) {
  const [session, setSession] = useState(() => readStoredSession());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const inflight = useRef(null);

  const ensureSession = useCallback(async () => {
    const cached = readStoredSession();
    if (cached?.accessToken && Array.isArray(cached.products)) {
      setSession(cached);
      setError(null);
      return cached;
    }

    if (inflight.current) return inflight.current;

    setLoading(true);
    setError(null);

    inflight.current = (async () => {
      try {
        const raw = await loginRetale();
        const normalized = mapLoginApiResponseToSession(raw);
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

  useEffect(() => {
    ensureSession().catch(() => {});
  }, [ensureSession]);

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
    }),
    [session, loading, error, ensureSession, refreshSession]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
}
