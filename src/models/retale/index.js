/**
 * Retale API → app models. UI imports from `src/models` only.
 */

export { RETALE_LOGIN_API_FIELDS } from './apiTypes';

export { mapApiCategoryToMenuCategory, mapApiCategoriesToMenu } from './mappers/categoryMapper';
export { mapApiProductToMenuProduct, mapApiProductsToMenu, resolveMenuProductImage } from './mappers/productMapper';
export { mapLoginApiResponseToSession } from './mappers/sessionMapper';
export { menuProductToCartAddPayload } from './mappers/cartMapper';
