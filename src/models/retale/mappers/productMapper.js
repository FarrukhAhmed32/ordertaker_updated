import { productImageUrl } from '../../../config/retale';

/** @typedef {import('../apiTypes').RetaleApiProduct} RetaleApiProduct */
/** @typedef {import('../domainTypes').MenuProduct} MenuProduct */

function num(v, fallback = 0) {
  const n = typeof v === 'string' ? parseFloat(v) : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Resolve display image URL from API product_image value.
 * Change here if uploads path or field name changes.
 * @param {string|null|undefined} productImage
 * @returns {string|null}
 */
export function resolveMenuProductImage(productImage) {
  return productImageUrl(productImage);
}

/**
 * Map one API product row → MenuProduct.
 * Adjust here if API renames price, ids, or image fields.
 * @param {RetaleApiProduct} raw
 * @returns {MenuProduct|null} null if required ids missing
 */
export function mapApiProductToMenuProduct(raw) {
  if (!raw) return null;
  const productId = num(raw.product_id, NaN);
  const variationId = num(raw.variation_id, NaN);
  if (!Number.isFinite(productId) || !Number.isFinite(variationId)) {
    return null;
  }

  const price = num(raw.unit_price, 0);
  const categoryName = raw.category_name != null && raw.category_name !== ''
    ? String(raw.category_name)
    : raw.dname != null
      ? String(raw.dname)
      : '';

  return {
    product_id: productId,
    variation_id: variationId,
    name: raw.name != null ? String(raw.name) : 'Item',
    price,
    category: raw.category_id != null ? String(raw.category_id) : '',
    categoryName,
    image: resolveMenuProductImage(raw.product_image),
    description: categoryName,
    sub_sku: raw.sub_sku != null ? String(raw.sub_sku) : undefined,
    variation: raw.variation != null ? String(raw.variation) : undefined,
  };
}

/**
 * @param {RetaleApiProduct[]|null|undefined} list
 * @returns {MenuProduct[]}
 */
export function mapApiProductsToMenu(list) {
  return (list || [])
    .map(mapApiProductToMenuProduct)
    .filter(Boolean);
}
