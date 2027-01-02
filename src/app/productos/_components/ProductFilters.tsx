"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";

import { SelectFilter, type SelectFilterOption } from "@/components/select-filter";
import { CategoryFilter } from "./CategoryFilter";

export type ProductFilterOption = {
  name: string;
  slug: string;
};

type ProductFiltersProps = {
  categories: ProductFilterOption[];
  brands: ProductFilterOption[];
};

const PRICE_PATTERN = /^\d+(?:\.\d{1,2})?$/;
const FILTER_PARAMS = ["q", "category", "brand", "minPrice", "maxPrice", "sort"] as const;

export function ProductFilters({ categories, brands }: ProductFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setQ(searchParams.get("q") ?? "");
    setMinPrice(searchParams.get("minPrice") ?? "");
    setMaxPrice(searchParams.get("maxPrice") ?? "");
    setError(null);
  }, [searchParams]);

  const hasActiveFilters = FILTER_PARAMS.some((param) => Boolean(searchParams.get(param)));

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const nextQ = q.trim();
    const nextMinPrice = minPrice.trim();
    const nextMaxPrice = maxPrice.trim();

    const validMinPrice = nextMinPrice === "" || PRICE_PATTERN.test(nextMinPrice);
    const validMaxPrice = nextMaxPrice === "" || PRICE_PATTERN.test(nextMaxPrice);

    if (!validMinPrice || !validMaxPrice) {
      setError("Ingresá precios válidos con hasta dos decimales.");
      return;
    }

    if (nextMinPrice !== "" && nextMaxPrice !== "" && Number(nextMinPrice) > Number(nextMaxPrice)) {
      setError("El precio mínimo no puede ser mayor que el precio máximo.");
      return;
    }

    const params = new URLSearchParams(searchParams.toString());

    if (nextQ) params.set("q", nextQ);
    else params.delete("q");

    if (nextMinPrice) params.set("minPrice", nextMinPrice);
    else params.delete("minPrice");

    if (nextMaxPrice) params.set("maxPrice", nextMaxPrice);
    else params.delete("maxPrice");

    params.set("page", "1");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  function clearFilters() {
    setQ("");
    setMinPrice("");
    setMaxPrice("");
    setError(null);
    router.push(pathname);
  }

  const brandOptions: SelectFilterOption[] = brands.map((brand) => ({
    label: brand.name,
    value: brand.slug,
  }));

  const sortOptions: SelectFilterOption[] = [
    { label: "Precio: menor a mayor", value: "price_asc" },
    { label: "Precio: mayor a menor", value: "price_desc" },
    { label: "Nombre: A–Z", value: "name_asc" },
  ];

  return (
    <div className="mb-6 rounded-xl border border-black/10 bg-white p-4">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <div className="min-w-0 flex-1">
          <label htmlFor="filter-q" className="mb-1 block text-sm font-medium text-black/70">
            Buscar
          </label>
          <input
            id="filter-q"
            type="search"
            value={q}
            onChange={(event) => setQ(event.target.value)}
            maxLength={100}
            placeholder="Nombre, marca o categoría"
            className="h-9 w-full rounded-full border border-border bg-white px-4 text-sm text-black/80 outline-none transition-colors hover:border-green-400 focus:border-green-400 focus:ring-2 focus:ring-green-300/40"
          />
        </div>

        <div className="flex gap-3">
          <div className="min-w-0 flex-1 sm:w-32 sm:flex-none">
            <label
              htmlFor="filter-minPrice"
              className="mb-1 block text-sm font-medium text-black/70"
            >
              Precio mín.
            </label>
            <input
              id="filter-minPrice"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
              placeholder="0"
              className="h-9 w-full rounded-full border border-border bg-white px-3 text-sm text-black/80 outline-none transition-colors hover:border-green-400 focus:border-green-400 focus:ring-2 focus:ring-green-300/40"
            />
          </div>
          <div className="min-w-0 flex-1 sm:w-32 sm:flex-none">
            <label
              htmlFor="filter-maxPrice"
              className="mb-1 block text-sm font-medium text-black/70"
            >
              Precio máx.
            </label>
            <input
              id="filter-maxPrice"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              placeholder="100"
              className="h-9 w-full rounded-full border border-border bg-white px-3 text-sm text-black/80 outline-none transition-colors hover:border-green-400 focus:border-green-400 focus:ring-2 focus:ring-green-300/40"
            />
          </div>
        </div>

        <button
          type="submit"
          className="h-9 rounded-full bg-green-800 px-5 text-sm font-medium text-white transition-colors hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
        >
          Aplicar
        </button>
      </form>

      {error ? (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <CategoryFilter categories={categories} value={searchParams.get("category") ?? ""} />
        <SelectFilter
          label="Marca"
          param="brand"
          options={brandOptions}
          allValue=""
          allLabel="Todas"
        />
        <SelectFilter
          label="Ordenar"
          param="sort"
          options={sortOptions}
          allValue="recent"
          allLabel="Más recientes"
        />

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={clearFilters}
            className="self-start text-sm font-medium text-green-800 underline underline-offset-4 hover:text-green-700 sm:ml-auto sm:self-auto"
          >
            Limpiar filtros
          </button>
        ) : null}
      </div>
    </div>
  );
}
