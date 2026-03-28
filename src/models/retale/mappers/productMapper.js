import { productImageUrl } from '../../../config/retale';

/** @typedef {import('../apiTypes').RetaleApiProduct} RetaleApiProduct */
/** @typedef {import('../domainTypes').MenuProduct} MenuProduct */

function num(v, fallback = 0) {
  const n = typeof v === 'string' ? parseFloat(v) : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function toStringId(value, fallback = '') {
  if (value == null) return fallback;
  return String(value);
}

function pickModifiers(rawSet) {
  const rows = rawSet?.modifiers ?? rawSet?.modifier_rows ?? rawSet?.rows ?? [];
  return (Array.isArray(rows) ? rows : [])
    .map((row) => {
      const variationId = num(row?.variation_id ?? row?.id, NaN);
      if (!Number.isFinite(variationId)) return null;
      return {
        variation_id: variationId,
        name: row?.name != null ? String(row.name) : 'Modifier',
        price: num(row?.unit_price ?? row?.sell_price_inc_tax ?? row?.default_sell_price, 0),
      };
    })
    .filter(Boolean);
}

function pickModifierSets(rawProduct) {
  const sets = rawProduct?.modifier_sets ?? [];
  return (Array.isArray(sets) ? sets : [])
    .map((set, index) => ({
      id: toStringId(set?.id, `set-${index}`),
      name: set?.name != null ? String(set.name) : `Modifiers ${index + 1}`,
      min: Math.max(0, num(set?.min ?? set?.minimum, 0)),
      max: Math.max(0, num(set?.max ?? set?.maximum, 0)),
      options: pickModifiers(set),
    }))
    .filter((set) => set.options.length > 0);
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
  const productId = num(raw.product_id ?? raw.id, NaN);
  const variationId = num(raw.variation_id ?? raw.id, NaN);
  if (!Number.isFinite(productId) || !Number.isFinite(variationId)) {
    return null;
  }

  const price = num(raw.unit_price ?? raw.sell_price_inc_tax, 0);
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
    image: resolveMenuProductImage(raw.product_image ?? raw.image),
    description: raw.description != null ? String(raw.description) : categoryName,
    sub_sku: raw.sub_sku != null ? String(raw.sub_sku) : undefined,
    variation: raw.variation != null ? String(raw.variation) : undefined,
    modifier_sets: pickModifierSets(raw),
  };
}

/**
 * @param {RetaleApiProduct[]|null|undefined} list
 * @returns {MenuProduct[]}
 */
export function mapApiProductsToMenu(list) {
  const normalized = (list || []).flatMap((raw) => {
    const variations = Array.isArray(raw?.variations) ? raw.variations : [];
    if (!variations.length) return [raw];

    return variations.map((variation) => ({
      ...raw,
      variation_id: variation?.variation_id ?? variation?.id,
      unit_price: variation?.unit_price ?? variation?.sell_price_inc_tax,
      variation: variation?.name,
      sub_sku: variation?.sub_sku,
    }));
  });

  return normalized
    .map(mapApiProductToMenuProduct)
    .filter(Boolean);
}
