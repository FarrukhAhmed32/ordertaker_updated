import { RETALE_PASSWORD, RETALE_USERNAME, retaleUrl } from '../config/retale';

/**
 * POST /api/login — returns raw JSON. Map with {@link mapLoginApiResponseToSession} from `../models`.
 * @param {{ username?: string, password?: string }} [credentials]
 * @returns {Promise<import('../models/retale/apiTypes').RetaleLoginApiResponse>}
 */
export async function loginRetale(credentials = {}) {
  const username = credentials.username ?? RETALE_USERNAME;
  const password = credentials.password ?? RETALE_PASSWORD;

  const res = await fetch(retaleUrl('/api/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ username, password }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.message || data?.error || `Login failed (${res.status})`;
    throw new Error(msg);
  }
  if (!data.success) {
    throw new Error(data?.message || 'Login was not successful');
  }
  return data;
}
