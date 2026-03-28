/**
 * Raw shapes returned by third-party menu + order APIs.
 */

/**
 * @typedef {Object} RetaleApiCategory
 * @property {number|string} [id]
 * @property {string} [name]
 * @property {string} [color]
 */

/**
 * @typedef {Object} RetaleApiVariation
 * @property {number|string} [variation_id]
 * @property {number|string} [id]
 * @property {string} [name]
 * @property {number|string} [unit_price]
 * @property {number|string} [sell_price_inc_tax]
 * @property {string|null} [sub_sku]
 */

/**
 * @typedef {Object} RetaleApiModifier
 * @property {number|string} [variation_id]
 * @property {number|string} [id]
 * @property {string} [name]
 * @property {number|string} [unit_price]
 * @property {number|string} [sell_price_inc_tax]
 */

/**
 * @typedef {Object} RetaleApiModifierSet
 * @property {number|string} [id]
 * @property {string} [name]
 * @property {number|string} [min]
 * @property {number|string} [max]
 * @property {number|string} [minimum]
 * @property {number|string} [maximum]
 * @property {RetaleApiModifier[]} [modifiers]
 * @property {RetaleApiModifier[]} [modifier_rows]
 */

/**
 * @typedef {Object} RetaleApiProduct
 * @property {number|string} [product_id]
 * @property {number|string} [id]
 * @property {string} [name]
 * @property {string} [description]
 * @property {number|string} [category_id]
 * @property {string} [category_name]
 * @property {string|null} [product_image]
 * @property {RetaleApiVariation[]} [variations]
 * @property {RetaleApiModifierSet[]} [modifier_sets]
 */

export const RETALE_MENU_API_FIELDS = Object.freeze({
  categories: ['categories', 'Categories', 'data.categories'],
  products: ['products', 'Products', 'data.products'],
});
