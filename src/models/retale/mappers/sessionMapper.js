import { retaleAssetUrl } from '../../../config/retale';
import { RETALE_LOGIN_API_FIELDS } from '../apiTypes';
import { mapApiCategoriesToMenu } from './categoryMapper';
import { mapApiProductsToMenu } from './productMapper';

/** @typedef {import('../apiTypes').RetaleLoginApiResponse} RetaleLoginApiResponse */
/** @typedef {import('../domainTypes').AppSession} AppSession */

/**
 * Pick nested user object — change key if API renames `User`.
 * @param {RetaleLoginApiResponse} raw
 */
function pickUser(raw) {
  return raw?.[RETALE_LOGIN_API_FIELDS.user] ?? raw?.user ?? null;
}

function pickCategories(raw) {
  return raw?.[RETALE_LOGIN_API_FIELDS.categories] ?? raw?.categories ?? [];
}

function pickProducts(raw) {
  return raw?.[RETALE_LOGIN_API_FIELDS.products] ?? raw?.products ?? [];
}

/**
 * Brand / invoice logo path from login envelope.
 * Adjust if API moves `color_logo` or business.logo format.
 * @param {RetaleLoginApiResponse} raw
 * @param {import('../apiTypes').RetaleApiUser|null} user
 */
function pickBrandLogoPath(raw, user) {
  const fromRoot = raw?.color_logo ?? raw?.colorLogo;
  if (fromRoot) return String(fromRoot).trim();

  const business = user?.business;
  const logo = business?.logo;
  if (typeof logo === 'string' && logo.includes(',')) {
    const second = logo.split(',')[1];
    return second ? second.trim() : null;
  }
  return null;
}

/**
 * Primary business location — adjust if API returns a different default.
 * @param {import('../apiTypes').RetaleApiBusiness|undefined} business
 */
function pickPrimaryLocation(business) {
  const locations = business?.locations;
  if (!Array.isArray(locations) || locations.length === 0) return null;
  return locations[0];
}

/**
 * Map full login JSON → AppSession for the client app.
 * Single entry point: when the API contract changes, update this file (+ field keys in apiTypes).
 * @param {RetaleLoginApiResponse} raw
 * @returns {AppSession}
 */
export function mapLoginApiResponseToSession(raw) {
  const user = pickUser(raw);
  const token = user?.access_token ?? user?.accessToken;
  if (!token) {
    throw new Error('Invalid login response: missing token');
  }

  const business = user?.business || {};
  const location = pickPrimaryLocation(business);

  const logoPath = pickBrandLogoPath(raw, user);

  return {
    accessToken: String(token),
    tokenExpiry: user?.token_expiry ?? user?.tokenExpiry ?? null,
    businessName: business.name != null ? String(business.name) : 'Restaurant',
    locationName: location?.name != null
      ? String(location.name)
      : location?.location_id != null
        ? String(location.location_id)
        : null,
    locationLandmark: location?.landmark != null ? String(location.landmark) : null,
    categories: mapApiCategoriesToMenu(pickCategories(raw)),
    products: mapApiProductsToMenu(pickProducts(raw)),
    brandLogoUrl: logoPath ? retaleAssetUrl(logoPath) : null,
  };
}
