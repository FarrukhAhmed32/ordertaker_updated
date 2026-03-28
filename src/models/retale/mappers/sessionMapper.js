import {
  RETALE_BUSINESS_ID,
  RETALE_DEFAULT_CONTACT_NO,
  RETALE_DEFAULT_CUSTOMER_NAME,
  RETALE_LOCATION_ID,
} from '../../../config/retale';
import { RETALE_MENU_API_FIELDS } from '../apiTypes';
import { mapApiCategoriesToMenu } from './categoryMapper';
import { mapApiProductsToMenu } from './productMapper';

/** @typedef {import('../domainTypes').AppSession} AppSession */

function getByPath(obj, path) {
  return path.split('.').reduce((acc, key) => (acc && acc[key] != null ? acc[key] : undefined), obj);
}

function pickFirst(raw, paths, fallback) {
  for (const p of paths) {
    const value = getByPath(raw, p);
    if (value != null) return value;
  }
  return fallback;
}

function hasModifierRows(product) {
  const sets = Array.isArray(product?.modifier_sets) ? product.modifier_sets : [];
  return sets.some((set) => {
    const rows = set?.rows ?? set?.modifiers ?? set?.modifier_rows ?? [];
    return Array.isArray(rows) && rows.length > 0;
  });
}

function pickBestProducts(raw, paths) {
  const candidates = paths
    .map((p) => getByPath(raw, p))
    .filter((value) => Array.isArray(value));

  if (!candidates.length) return [];
  if (candidates.length === 1) return candidates[0];

  return candidates
    .slice()
    .sort((a, b) => {
      const aScore = a.reduce((count, item) => count + (hasModifierRows(item) ? 1 : 0), 0);
      const bScore = b.reduce((count, item) => count + (hasModifierRows(item) ? 1 : 0), 0);
      if (aScore !== bScore) return bScore - aScore;
      return b.length - a.length;
    })[0];
}

/**
 * Map token + menu JSON into AppSession.
 * @param {{ accessToken: string, tokenExpiry?: string|null, menuResponse: any, businessId?: number, locationId?: number, contactNo?: string, customerName?: string }} payload
 * @returns {AppSession}
 */
export function mapTokenAndMenuToSession(payload) {
  const menuResponse = payload?.menuResponse ?? {};
  const categories = pickFirst(menuResponse, RETALE_MENU_API_FIELDS.categories, []);
  const products = pickBestProducts(menuResponse, RETALE_MENU_API_FIELDS.products);
  const businessName =
    menuResponse?.business?.name ??
    menuResponse?.business_name ??
    menuResponse?.data?.business_name ??
    'Restaurant';
  const locationName =
    menuResponse?.location?.name ??
    menuResponse?.location_name ??
    menuResponse?.data?.location_name ??
    null;
  const locationLandmark =
    menuResponse?.location?.landmark ??
    menuResponse?.location_landmark ??
    menuResponse?.data?.location_landmark ??
    null;
  const brandLogoUrl =
    menuResponse?.brand_logo ??
    menuResponse?.color_logo ??
    menuResponse?.business?.logo ??
    menuResponse?.data?.brand_logo ??
    null;

  return {
    accessToken: String(payload.accessToken),
    tokenExpiry: payload.tokenExpiry ?? null,
    businessName: String(businessName),
    businessId: Number(payload.businessId ?? RETALE_BUSINESS_ID),
    locationId: Number(payload.locationId ?? RETALE_LOCATION_ID),
    locationName: locationName != null ? String(locationName) : null,
    locationLandmark: locationLandmark != null ? String(locationLandmark) : null,
    contactNo: String(payload.contactNo || RETALE_DEFAULT_CONTACT_NO),
    customerName: String(payload.customerName || RETALE_DEFAULT_CUSTOMER_NAME),
    categories: mapApiCategoriesToMenu(categories),
    products: mapApiProductsToMenu(products),
    brandLogoUrl: brandLogoUrl ? String(brandLogoUrl) : null,
  };
}
