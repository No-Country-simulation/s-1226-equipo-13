export type { CatalogFilters } from "./schemas/catalog.schema";
export { catalogFiltersSchema, productSlugSchema } from "./schemas/catalog.schema";
export { getCategories, getProductBySlug, getProductList } from "./services/catalog.service";
