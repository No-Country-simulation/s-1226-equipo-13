import MainLayout from "@/components/layout/main-layout";
import { getCategories } from "@/modules/products";
import { MainProducts } from "./_components/MainProducts";

type ProductsPageProps = {
  searchParams: Promise<{
    page?: string;
    tab?: string;
    category?: string;
  }>;
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const page = Number.parseInt(params.page ?? "1", 10);
  const currentPage = Number.isFinite(page) && page > 0 ? page : 1;
  const tab = params.tab ?? "all";
  const rawCategory = params.category?.trim() || undefined;

  const categories = await getCategories();
  const category =
    rawCategory && categories.some((c) => c.slug === rawCategory) ? rawCategory : undefined;

  return (
    <MainLayout>
      <div className="mb-5 mt-10">
        <h2 className="text-3xl font-extrabold text-black/80">Todos los productos</h2>
        <p className="text-black/70">Explora la seccion de prendas de EcoShop</p>
      </div>
      <MainProducts
        currentPage={currentPage}
        activeTab={tab}
        selectedCategory={category}
        categories={categories}
      />
    </MainLayout>
  );
}
