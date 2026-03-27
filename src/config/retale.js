const trimSlash = (s) => String(s || '').replace(/\/$/, '');

/** Default API host; login: `https://dev.retale.tech:8774/api/login`. Override with REACT_APP_RETALE_API_ORIGIN. */
const DEFAULT_RETALE_ORIGIN = 'https://dev.retale.tech:8774';

const fromEnv = trimSlash(process.env.REACT_APP_RETALE_API_ORIGIN || '');
export const RETALE_API_ORIGIN = fromEnv || DEFAULT_RETALE_ORIGIN;

export const RETALE_USERNAME = process.env.REACT_APP_RETALE_USERNAME || 'admin';
export const RETALE_PASSWORD = process.env.REACT_APP_RETALE_PASSWORD || 'Ret@le786#!';

export function retaleUrl(path) {
  const p = path.startsWith('/') ? path : `/${path}`;
  if (RETALE_API_ORIGIN) return `${RETALE_API_ORIGIN}${p}`;
  return p;
}

export function retaleAssetUrl(relativePath) {
  if (!relativePath) return null;
  if (/^https?:\/\//i.test(relativePath)) return relativePath;
  const normalized = String(relativePath).replace(/\\/g, '/');
  const withSlash = normalized.startsWith('/') ? normalized : `/${normalized}`;
  if (RETALE_API_ORIGIN) return `${RETALE_API_ORIGIN}${withSlash}`;
  return withSlash;
}

export function productImageUrl(filename) {
  if (!filename) return null;
  if (/^https?:\/\//i.test(filename)) return filename;
  const name = String(filename).replace(/\\/g, '/').split('/').pop();
  return retaleUrl(`/uploads/media/${encodeURIComponent(name)}`);
}
