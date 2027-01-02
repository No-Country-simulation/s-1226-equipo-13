import MainLayout from "@/components/layout/main-layout";
import {
  type CatalogFilters,
  catalogFiltersSchema,
  getBrands,
  getCategories,
} from "@/modules/products";
import { MainProducts } from "./_components/MainProducts";

type ProductsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const rawParams: Record<string, string> = {};

  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string") rawParams[key] = value;
  }

  const parsedFilters = catalogFiltersSchema.safeParse(rawParams);
  const filters: CatalogFilters = parsedFilters.success
    ? parsedFilters.data
    : { page: 1, sort: "recent" };

  const [categories, brands] = await Promise.all([getCategories(), getBrands()]);

  return (
    <MainLayout>
      <div className="px-5">
        <div className="mb-5 mt-10">
          <h1 className="text-3xl font-extrabold text-black/80">Todos los productos</h1>
          <p className="text-black/70">Explora productos sostenibles de EcoShop</p>
        </div>
        <MainProducts filters={filters} categories={categories} brands={brands} />
      </div>
    </MainLayout>
  );
}
