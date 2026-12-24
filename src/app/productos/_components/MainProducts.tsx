import { TabsContent } from "@/components/ui/tabs";
import AllProducts from "./AllProducts";
import { CategoryFilter, type CategoryOption } from "./CategoryFilter";
import { ProductsTabs } from "./ProductsTabs";

type MainProductsProps = {
  currentPage: number;
  activeTab: string;
  selectedCategory?: string;
  categories: CategoryOption[];
};

export function MainProducts({
  currentPage,
  activeTab,
  selectedCategory,
  categories,
}: MainProductsProps) {
  const tab = ["all", "tshirt", "pole"].includes(activeTab) ? activeTab : "all";

  return (
    <ProductsTabs
      activeTab={tab}
      filters={<CategoryFilter categories={categories} value={selectedCategory ?? ""} />}
    >
      <TabsContent value="all">
        <AllProducts
          page={currentPage}
          perPage={8}
          category={selectedCategory}
          basePath="/productos"
          searchParams={{ tab: "all", ...(selectedCategory ? { category: selectedCategory } : {}) }}
        />
      </TabsContent>
      <TabsContent value="tshirt">
        {/* Cuando exista la categoría, reutilizá AllProducts:
            <AllProducts page={currentPage} perPage={8} category="camisetas" basePath="/products" searchParams={{ tab: "tshirt", ...(selectedCategory ? { category: selectedCategory } : {}) }} /> */}
        <p className="text-black/70">Próximamente.</p>
      </TabsContent>
      <TabsContent value="pole">
        {/* Cuando exista la categoría, reutilizá AllProducts:
            <AllProducts page={currentPage} perPage={8} category="polos" basePath="/products" searchParams={{ tab: "pole", ...(selectedCategory ? { category: selectedCategory } : {}) }} /> */}
        <p className="text-black/70">Próximamente.</p>
      </TabsContent>
    </ProductsTabs>
  );
}
