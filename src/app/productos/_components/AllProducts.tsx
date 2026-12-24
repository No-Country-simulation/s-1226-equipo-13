import { getProductList } from "@/modules/products";

import { CardProduct } from "./CardProduct";
import { ProductsPagination } from "./ProductsPagination";

type AllProductsProps = {
  page?: number;
  perPage?: number;
  category?: string;
  basePath?: string;
  searchParams?: Record<string, string | undefined>;
};

export default async function AllProducts({
  page = 1,
  perPage = 8,
  category,
  basePath = "/products",
  searchParams = {},
}: AllProductsProps) {
  const result = await getProductList({
    page,
    perPage,
    sort: "recent",
    ...(category ? { category } : {}),
  });

  if (result.data.length === 0) {
    return <p className="text-black/70">No hay productos para mostrar.</p>;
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
        searchParams={searchParams}
      />
    </div>
  );
}
