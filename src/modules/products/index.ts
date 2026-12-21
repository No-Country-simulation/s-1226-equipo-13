export type { CatalogFilters } from "./schemas/catalog.schema";
export { catalogFiltersSchema, productSlugSchema } from "./schemas/catalog.schema";
export { getProductBySlug, getProductList } from "./services/catalog.service";
