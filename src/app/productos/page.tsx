import MainLayout from "@/components/layout/main-layout";
import { getCategories } from "@/modules/products";
import { MainProducts } from "./_components/MainProducts";

type ProductsPageProps = {
  searchParams: Promise<{
    page?: string;
    category?: string;
  }>;
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const page = Number.parseInt(params.page ?? "1", 10);
  const currentPage = Number.isFinite(page) && page > 0 ? page : 1;
  const rawCategory = params.category?.trim() || undefined;

  const categories = await getCategories();
  const category =
    rawCategory && categories.some((c) => c.slug === rawCategory) ? rawCategory : undefined;

  return (
    <MainLayout>
      <div className="px-5">
        <div className="mb-5 mt-10">
          <h1 className="text-3xl font-extrabold text-black/80">Todos los productos</h1>
          <p className="text-black/70">Explora productos sostenibles de EcoShop</p>
        </div>
        <MainProducts
          currentPage={currentPage}
          selectedCategory={category}
          categories={categories}
        />
      </div>
    </MainLayout>
  );
}
