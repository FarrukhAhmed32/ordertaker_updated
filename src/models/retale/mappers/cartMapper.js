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
    note: product.note || '',
    modifiers: (Array.isArray(product.modifiers) ? product.modifiers : [])
      .map((m) => ({
        variation_id: num(m?.variation_id, NaN),
        name: m?.name != null ? String(m.name) : 'Modifier',
        quantity: Math.max(1, num(m?.quantity, 1)),
        unit_price: num(m?.unit_price ?? m?.price, 0),
      }))
      .filter((m) => Number.isFinite(m.variation_id)),
    quantity: qty,
  };
}
