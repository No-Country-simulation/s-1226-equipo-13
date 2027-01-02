export {
  BRAND_PRODUCTS_PER_PAGE,
  findScopedProduct,
} from "./repositories/brand-product.repository";
export type {
  BrandProductListQuery,
  CreateBrandProductInput,
  UpdateBrandProductInput,
} from "./schemas/brand-product.schema";
export {
  brandProductListQuerySchema,
  categoryIdSchema,
  createBrandProductSchema,
  productIdSchema,
  productSlugInputSchema,
  updateBrandProductSchema,
} from "./schemas/brand-product.schema";
export type { CatalogFilters } from "./schemas/catalog.schema";
export { catalogFiltersSchema, productSlugSchema } from "./schemas/catalog.schema";
export type { BrandProduct } from "./services/brand-product.service";
export {
  BrandProductCategoryNotFoundError,
  BrandProductNotFoundError,
  BrandProductSlugConflictError,
  createBrandProduct,
  deactivateBrandProduct,
  getBrandProduct,
  listBrandProducts,
  updateBrandProduct,
} from "./services/brand-product.service";
export {
  getBrands,
  getCategories,
  getProductBySlug,
  getProductList,
} from "./services/catalog.service";
export {
  MAX_PRODUCT_SLUG_LENGTH,
  slugifyProductName,
} from "./services/product-slug.service";
