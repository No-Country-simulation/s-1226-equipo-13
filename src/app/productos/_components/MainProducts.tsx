import AllProducts from "./AllProducts";
import { CategoryFilter, type CategoryOption } from "./CategoryFilter";

type MainProductsProps = {
  currentPage: number;
  selectedCategory?: string;
  categories: CategoryOption[];
};

export function MainProducts({ currentPage, selectedCategory, categories }: MainProductsProps) {
  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        <CategoryFilter categories={categories} value={selectedCategory ?? ""} />
      </div>
      <AllProducts
        page={currentPage}
        category={selectedCategory}
        basePath="/productos"
        searchParams={selectedCategory ? { category: selectedCategory } : {}}
      />
    </div>
  );
}
