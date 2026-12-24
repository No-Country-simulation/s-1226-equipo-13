"use client";

import { SelectFilter, type SelectFilterOption } from "@/components/select-filter";
import { formatCategorySlug } from "@/lib/format-category";

export type CategoryOption = {
  name: string;
  slug: string;
};

type CategoryFilterProps = {
  categories: CategoryOption[];
  value?: string;
  className?: string;
};

export function CategoryFilter({ categories, value, className }: CategoryFilterProps) {
  const options: SelectFilterOption[] = categories.map((category) => ({
    label: category.name || formatCategorySlug(category.slug),
    value: category.slug,
  }));

  return (
    <SelectFilter
      label="Categoría"
      param="category"
      options={options}
      allValue=""
      allLabel="Todos"
      value={value ?? ""}
      className={className}
    />
  );
}
