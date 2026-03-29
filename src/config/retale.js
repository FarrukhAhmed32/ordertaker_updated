const trimSlash = (s) => String(s || '').replace(/\/$/, '');

/** Default API host; login: `https://dev.retale.tech:8774/api/login`. Override with REACT_APP_RETALE_API_ORIGIN. */
const DEFAULT_RETALE_ORIGIN = 'https://bbq-clf-backup.retale.tech:6580';

const fromEnv = trimSlash(process.env.REACT_APP_RETALE_API_ORIGIN || '');
export const RETALE_API_ORIGIN = fromEnv || DEFAULT_RETALE_ORIGIN;

export const RETALE_USERNAME = process.env.REACT_APP_RETALE_USERNAME || 'admin';
export const RETALE_PASSWORD = process.env.REACT_APP_RETALE_PASSWORD || 'Ret@le786#!';
export const RETALE_BUSINESS_ID = Number(process.env.REACT_APP_RETALE_BUSINESS_ID || 1);
export const RETALE_LOCATION_ID = Number(process.env.REACT_APP_RETALE_LOCATION_ID || 1);
export const RETALE_DEFAULT_CONTACT_NO = process.env.REACT_APP_RETALE_CONTACT_NO || '03001234567';
export const RETALE_DEFAULT_CUSTOMER_NAME = process.env.REACT_APP_RETALE_CUSTOMER_NAME || 'Walkin Guest';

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
  const normalized = String(filename).replace(/\\/g, '/');
  if (normalized.startsWith('/uploads/')) return retaleUrl(normalized);
  if (normalized.startsWith('uploads/')) return retaleUrl(`/${normalized}`);
  const name = normalized.split('/').pop();
  // Third-party menu API sends product image as filename; assets live under /uploads/img.
  return retaleUrl(`/uploads/img/${encodeURIComponent(name)}`);
}
