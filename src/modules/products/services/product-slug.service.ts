export const MAX_PRODUCT_SLUG_LENGTH = 80;

/**
 * Derives an ASCII product slug from a product name. Slugs are restricted to
 * `^[a-z0-9]+(?:-[a-z0-9]+)*$` (catalog convention), so accents and the enie are folded and
 * every other separator collapses into a single hyphen.
 */
export function slugifyProductName(name: string): string {
  const normalized = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return normalized.slice(0, MAX_PRODUCT_SLUG_LENGTH).replace(/-+$/g, "");
}
