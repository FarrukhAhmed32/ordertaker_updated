/**
 * App-facing models (normalized). UI and storage should depend on these shapes,
 * not on Retale API field names.
 *
 * @typedef {Object} MenuCategory
 * @property {string} id
 * @property {string} name
 * @property {string} [color]
 */

/**
 * @typedef {Object} MenuModifierOption
 * @property {number} variation_id
 * @property {string} name
 * @property {number} price
 */

/**
 * @typedef {Object} MenuModifierSet
 * @property {string} id
 * @property {string} name
 * @property {number} min
 * @property {number} max
 * @property {MenuModifierOption[]} options
 */

/**
 * @typedef {Object} MenuProduct
 * @property {number} product_id
 * @property {number} variation_id
 * @property {string} name
 * @property {number} price
 * @property {string} category
 * @property {string} categoryName
 * @property {string|null} image
 * @property {string} description
 * @property {string} [sub_sku]
 * @property {string} [variation]
 * @property {MenuModifierSet[]} [modifier_sets]
 */

/**
 * Persisted session used by SessionContext / sessionStorage.
 * @typedef {Object} AppSession
 * @property {string} accessToken
 * @property {string|null} tokenExpiry
 * @property {string} businessName
 * @property {number} businessId
 * @property {number} locationId
 * @property {string|null} locationName
 * @property {string|null} locationLandmark
 * @property {string} contactNo
 * @property {string} customerName
 * @property {MenuCategory[]} categories
 * @property {MenuProduct[]} products
 * @property {string|null} brandLogoUrl
 */

/**
 * Payload for CartContext ADD action.
 * @typedef {Object} CartAddPayload
 * @property {number} product_id
 * @property {number} variation_id
 * @property {string} name
 * @property {number} unit_price
 * @property {string|null} [image]
 * @property {string} [categoryName]
 * @property {string} [description]
 * @property {string} [note]
 * @property {{ variation_id: number, name: string, quantity: number, unit_price: number }[]} [modifiers]
 * @property {number} quantity
 */

/**
 * One persisted cart row (localStorage).
 * @typedef {Object} CartLine
 * @property {string} lineId
 * @property {number} product_id
 * @property {number} variation_id
 * @property {string} name
 * @property {number} unit_price
 * @property {string|null} [image]
 * @property {string} [categoryName]
 * @property {string} [description]
 * @property {string} [note]
 * @property {{ variation_id: number, name: string, quantity: number, unit_price: number }[]} [modifiers]
 * @property {number} quantity
 */

export {};
