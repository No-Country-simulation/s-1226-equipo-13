import type { CatalogFilters } from "@/modules/products";

import AllProducts from "./AllProducts";
import { type ProductFilterOption, ProductFilters } from "./ProductFilters";

type MainProductsProps = {
  filters: CatalogFilters;
  categories: ProductFilterOption[];
  brands: ProductFilterOption[];
};

export function MainProducts({ filters, categories, brands }: MainProductsProps) {
  return (
    <div>
      <ProductFilters categories={categories} brands={brands} />
      <AllProducts filters={filters} basePath="/productos" />
    </div>
  );
}
