/** @typedef {import('../domainTypes').MenuProduct} MenuProduct */
/** @typedef {import('../domainTypes').CartAddPayload} CartAddPayload */

function num(v, fallback = 0) {
  const n = typeof v === 'string' ? parseFloat(v) : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Build CartContext ADD payload from a MenuProduct (e.g. detail screen).
 * Keeps cart field names in one place if cart storage shape changes.
 * @param {MenuProduct} product
 * @param {number} quantity
 * @returns {CartAddPayload|null}
 */
export function menuProductToCartAddPayload(product, quantity) {
  if (!product || product.product_id == null || product.variation_id == null) {
    return null;
  }
  const qty = Math.max(1, num(quantity, 1));
  const unitPrice = num(product.price, 0);

  return {
    product_id: product.product_id,
    variation_id: product.variation_id,
    name: product.name || 'Item',
    unit_price: unitPrice,
    image: product.image ?? null,
    categoryName: product.categoryName || '',
    description: product.description || '',
    quantity: qty,
  };
}
