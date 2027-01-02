import Link from "next/link";

import { type CatalogFilters, getProductList } from "@/modules/products";

import { CardProduct } from "./CardProduct";
import { ProductsPagination } from "./ProductsPagination";

type AllProductsProps = {
  filters: CatalogFilters;
  basePath?: string;
};

function buildSearchParams(filters: CatalogFilters) {
  const searchParams: Record<string, string | undefined> = {};

  if (filters.q) searchParams.q = filters.q;
  if (filters.category) searchParams.category = filters.category;
  if (filters.brand) searchParams.brand = filters.brand;
  if (filters.minPrice !== undefined) searchParams.minPrice = String(filters.minPrice);
  if (filters.maxPrice !== undefined) searchParams.maxPrice = String(filters.maxPrice);
  if (filters.sort !== "recent") searchParams.sort = filters.sort;

  return searchParams;
}

export default async function AllProducts({ filters, basePath = "/productos" }: AllProductsProps) {
  const result = await getProductList(filters);

  if (result.data.length === 0) {
    return (
      <div className="mb-10 rounded-xl border border-black/10 bg-white p-6 text-black/70">
        <p>No encontramos productos con los filtros seleccionados.</p>
        <Link
          href={basePath}
          className="mt-2 inline-block text-sm font-medium text-green-800 underline"
        >
          Ver todos los productos
        </Link>
      </div>
    );
  }

  return (
    <div className="mb-10">
      <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {result.data.map((product) => (
          <CardProduct key={product.id} product={product} />
        ))}
      </ul>

      <ProductsPagination
        currentPage={result.pagination.page}
        totalPages={result.pagination.totalPages}
        basePath={basePath}
        searchParams={buildSearchParams(filters)}
      />
    </div>
  );
}
