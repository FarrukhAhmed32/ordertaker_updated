/** @typedef {import('../apiTypes').RetaleApiCategory} RetaleApiCategory */
/** @typedef {import('../domainTypes').MenuCategory} MenuCategory */

/**
 * Map one API category row → MenuCategory.
 * Adjust here if API renames or nests category fields.
 * @param {RetaleApiCategory} raw
 * @returns {MenuCategory}
 */
export function mapApiCategoryToMenuCategory(raw) {
  if (!raw || raw.id == null) {
    return { id: '', name: 'Unknown' };
  }
  return {
    id: String(raw.id),
    name: raw.name != null ? String(raw.name) : 'Category',
    color: raw.color != null ? String(raw.color) : undefined,
  };
}

/**
 * @param {RetaleApiCategory[]|null|undefined} list
 * @returns {MenuCategory[]}
 */
export function mapApiCategoriesToMenu(list) {
  return (list || []).map(mapApiCategoryToMenuCategory).filter((c) => c.id !== '');
}
