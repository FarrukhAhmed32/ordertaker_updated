/**
 * Raw shapes returned by Retale `/api/login` (and nested objects).
 * When the API changes, update field access only in ./mappers/* — not in UI code.
 *
 * @typedef {Object} RetaleLoginApiResponse
 * @property {boolean} success
 * @property {string} [message]
 * @property {string} [aeskey]
 * @property {string} [server]
 * @property {string} [print]
 * @property {string} [color_logo]
 * @property {string} [prefix]
 * @property {RetaleApiUser} [User]
 * @property {RetaleApiCategory[]} [Categories]
 * @property {RetaleApiProduct[]} [Products]
 */

/**
 * @typedef {Object} RetaleApiUser
 * @property {number|string} id
 * @property {string} [access_token]
 * @property {string} [token_expiry]
 * @property {RetaleApiBusiness} [business]
 */

/**
 * @typedef {Object} RetaleApiBusiness
 * @property {number|string} [id]
 * @property {string} [name]
 * @property {string} [logo] comma-separated paths on some installs
 * @property {RetaleApiLocation[]} [locations]
 */

/**
 * @typedef {Object} RetaleApiLocation
 * @property {number|string} [id]
 * @property {string} [location_id]
 * @property {string} [name]
 * @property {string} [landmark]
 */

/**
 * @typedef {Object} RetaleApiCategory
 * @property {number|string} id
 * @property {string} name
 * @property {string} [color]
 * @property {string} [tile_color]
 * @property {number|string} [parent_id]
 * @property {string} [category_type]
 */

/**
 * @typedef {Object} RetaleApiProduct
 * @property {number|string} product_id
 * @property {number|string} variation_id
 * @property {string} name
 * @property {number|string} [unit_price]
 * @property {number|string} category_id
 * @property {string} [category_name]
 * @property {string} [dname] display / department name in some payloads
 * @property {string|null} [product_image]
 * @property {string} [sub_sku]
 * @property {string} [variation]
 * @property {string} [type]
 */

export const RETALE_LOGIN_API_FIELDS = Object.freeze({
  user: 'User',
  categories: 'Categories',
  products: 'Products',
});
