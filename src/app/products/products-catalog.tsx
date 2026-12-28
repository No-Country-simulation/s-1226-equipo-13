"use client";

import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Leaf,
  LoaderCircle,
  PackageSearch,
  Search,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

type SortOption = "recent" | "price_asc" | "price_desc" | "name_asc";

interface CatalogFilters {
  q: string;
  category: string;
  brand: string;
  minPrice: string;
  maxPrice: string;
  sort: SortOption;
}

interface CatalogProduct {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: string;
  currency: string;
  imageUrl: string | null;
  brand: {
    name: string;
    slug: string;
  };
  category: {
    name: string;
    slug: string;
  };
  inStock: boolean;
  impactCalculation: {
    totalCo2eKg: string;
  } | null;
}

interface Pagination {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
}

interface CatalogResponse {
  data: CatalogProduct[];
  pagination: Pagination;
}

const DEFAULT_FILTERS: CatalogFilters = {
  q: "",
  category: "",
  brand: "",
  minPrice: "",
  maxPrice: "",
  sort: "recent",
};

// Categorías disponibles en los datos actuales del seed.
const categories = [
  { name: "Cuidado personal", slug: "cuidado-personal" },
  { name: "Hogar reutilizable", slug: "hogar-reutilizable" },
  { name: "Indumentaria", slug: "indumentaria" },
  { name: "Alimentos", slug: "alimentos" },
  { name: "Limpieza", slug: "limpieza" },
];

// Marcas disponibles en los datos actuales del seed.
const brands = [
  { name: "Tierra Viva", slug: "tierra-viva" },
  { name: "Andes Wear", slug: "andes-wear" },
  { name: "EcoHogar", slug: "ecohogar" },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCatalogProduct(value: unknown): value is CatalogProduct {
  if (!isRecord(value)) return false;

  if (!isRecord(value.brand) || !isRecord(value.category)) return false;

  const impact = value.impactCalculation;

  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.slug === "string" &&
    (value.description === null || typeof value.description === "string") &&
    typeof value.price === "string" &&
    typeof value.currency === "string" &&
    (value.imageUrl === null || typeof value.imageUrl === "string") &&
    typeof value.brand.name === "string" &&
    typeof value.brand.slug === "string" &&
    typeof value.category.name === "string" &&
    typeof value.category.slug === "string" &&
    typeof value.inStock === "boolean" &&
    (impact === null ||
      (isRecord(impact) && typeof impact.totalCo2eKg === "string"))
  );
}

function isCatalogResponse(value: unknown): value is CatalogResponse {
  if (!isRecord(value) || !isRecord(value.pagination)) return false;

  const pagination = value.pagination;

  return (
    Array.isArray(value.data) &&
    value.data.every(isCatalogProduct) &&
    typeof pagination.page === "number" &&
    typeof pagination.perPage === "number" &&
    typeof pagination.total === "number" &&
    typeof pagination.totalPages === "number"
  );
}

function formatPrice(price: string, currency: string): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(price));
}

function formatImpact(value: string): string {
  return `${Number(value).toFixed(3)} kg CO₂e`;
}

export default function ProductCatalog() {
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);

  const [draftFilters, setDraftFilters] =
    useState<CatalogFilters>(DEFAULT_FILTERS);

  const [appliedFilters, setAppliedFilters] =
    useState<CatalogFilters>(DEFAULT_FILTERS);

  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Consulta el catálogo cada vez que cambia la página o los filtros aplicados.
  useEffect(() => {
    const controller = new AbortController();

    async function fetchProducts() {
      setIsLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          page: String(page),
          sort: appliedFilters.sort,
        });

        if (appliedFilters.q) {
          params.set("q", appliedFilters.q);
        }

        if (appliedFilters.category) {
          params.set("category", appliedFilters.category);
        }

        if (appliedFilters.brand) {
          params.set("brand", appliedFilters.brand);
        }

        if (appliedFilters.minPrice) {
          params.set("minPrice", appliedFilters.minPrice);
        }

        if (appliedFilters.maxPrice) {
          params.set("maxPrice", appliedFilters.maxPrice);
        }

        const response = await fetch(`/api/products?${params.toString()}`, {
          method: "GET",
          signal: controller.signal,
          headers: {
            Accept: "application/json",
          },
        });

        const payload: unknown = await response.json();

        if (!response.ok) {
          const message =
            isRecord(payload) && typeof payload.error === "string"
              ? payload.error
              : "No fue posible cargar los productos.";

          throw new Error(message);
        }

        if (!isCatalogResponse(payload)) {
          throw new Error("La respuesta del servidor tiene un formato inválido.");
        }

        setProducts(payload.data);
        setPagination(payload.pagination);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setProducts([]);
        setPagination(null);
        setError("No pudimos cargar los productos. Intentá nuevamente.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void fetchProducts();

    return () => {
      controller.abort();
    };
  }, [page, appliedFilters]);

  // Aplica la búsqueda y los filtros seleccionados.
  function handleApplyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const minPrice = draftFilters.minPrice.trim();
    const maxPrice = draftFilters.maxPrice.trim();

    const validPrice = /^\d+(?:\.\d{1,2})?$/;

    if (
      (minPrice && !validPrice.test(minPrice)) ||
      (maxPrice && !validPrice.test(maxPrice))
    ) {
      setError("Ingresá precios válidos con un máximo de dos decimales.");
      return;
    }

    if (
      minPrice &&
      maxPrice &&
      Number(minPrice) > Number(maxPrice)
    ) {
      setError("El precio mínimo no puede superar el precio máximo.");
      return;
    }

    setError(null);

    setAppliedFilters({
      ...draftFilters,
      q: draftFilters.q.trim(),
    });

    setPage(1);
  }

  // Restablece todos los filtros.
  function handleClearFilters() {
    setDraftFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setPage(1);
    setError(null);
  }

  return (
    <section className="mx-auto max-w-7xl px-6 py-12 md:py-16">
      {/* Encabezado */}
      <div className="mb-10">
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-800">
          <Leaf size={16} />
          Consumo consciente
        </span>

        <h1 className="mt-5 text-3xl font-bold tracking-tight text-neutral-900 md:text-5xl">
          Nuestros productos
        </h1>

        <p className="mt-4 max-w-2xl leading-7 text-neutral-600">
          Descubrí productos de marcas comprometidas con un consumo más
          responsable. Elegí alternativas que cuidan el planeta.
        </p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* Panel de filtros */}
        <aside className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-bold text-neutral-900">
              Filtros
            </h2>

            <Search size={20} className="text-emerald-700" />
          </div>

          <form onSubmit={handleApplyFilters} className="space-y-5">
            {/* Búsqueda */}
            <div>
              <label
                htmlFor="product-search"
                className="mb-2 block text-sm font-semibold text-neutral-700"
              >
                Buscar productos
              </label>

              <input
                id="product-search"
                type="search"
                maxLength={100}
                value={draftFilters.q}
                onChange={(event) =>
                  setDraftFilters((current) => ({
                    ...current,
                    q: event.target.value,
                  }))
                }
                placeholder="Nombre, marca o producto..."
                className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            {/* Categoría */}
            <div>
              <label
                htmlFor="product-category"
                className="mb-2 block text-sm font-semibold text-neutral-700"
              >
                Categoría
              </label>

              <select
                id="product-category"
                value={draftFilters.category}
                onChange={(event) =>
                  setDraftFilters((current) => ({
                    ...current,
                    category: event.target.value,
                  }))
                }
                className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-600"
              >
                <option value="">Todas las categorías</option>

                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Marca */}
            <div>
              <label
                htmlFor="product-brand"
                className="mb-2 block text-sm font-semibold text-neutral-700"
              >
                Marca
              </label>

              <select
                id="product-brand"
                value={draftFilters.brand}
                onChange={(event) =>
                  setDraftFilters((current) => ({
                    ...current,
                    brand: event.target.value,
                  }))
                }
                className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-600"
              >
                <option value="">Todas las marcas</option>

                {brands.map((brand) => (
                  <option key={brand.slug} value={brand.slug}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Precio */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-neutral-700">
                Rango de precios
              </label>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="min-price"
                    className="mb-1 block text-xs text-neutral-500"
                  >
                    Desde
                  </label>

                  <input
                    id="min-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={draftFilters.minPrice}
                    onChange={(event) =>
                      setDraftFilters((current) => ({
                        ...current,
                        minPrice: event.target.value,
                      }))
                    }
                    placeholder="Mínimo"
                    className="w-full min-w-0 rounded-xl border border-neutral-200 px-3 py-3 text-sm outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="max-price"
                    className="mb-1 block text-xs text-neutral-500"
                  >
                    Hasta
                  </label>

                  <input
                    id="max-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={draftFilters.maxPrice}
                    onChange={(event) =>
                      setDraftFilters((current) => ({
                        ...current,
                        maxPrice: event.target.value,
                      }))
                    }
                    placeholder="Máximo"
                    className="w-full min-w-0 rounded-xl border border-neutral-200 px-3 py-3 text-sm outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
            </div>

            {/* Ordenamiento */}
            <div>
              <label
                htmlFor="product-sort"
                className="mb-2 block text-sm font-semibold text-neutral-700"
              >
                Ordenar por
              </label>

              <select
                id="product-sort"
                value={draftFilters.sort}
                onChange={(event) =>
                  setDraftFilters((current) => ({
                    ...current,
                    sort: event.target.value as SortOption,
                  }))
                }
                className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-600"
              >
                <option value="recent">Más recientes</option>
                <option value="price_asc">Menor precio</option>
                <option value="price_desc">Mayor precio</option>
                <option value="name_asc">Nombre A-Z</option>
              </select>
            </div>

            {/* Acciones */}
            <div className="space-y-3 pt-2">
              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white transition hover:bg-emerald-800"
              >
                Aplicar filtros
              </button>

              <button
                type="button"
                onClick={handleClearFilters}
                className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50"
              >
                Limpiar filtros
              </button>
            </div>
          </form>
        </aside>

        {/* Resultados */}
        <div className="min-w-0">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-neutral-900">
                Explorá el catálogo
              </h2>

              {pagination && (
                <p className="mt-1 text-sm text-neutral-500">
                  {pagination.total}{" "}
                  {pagination.total === 1 ? "producto encontrado" : "productos encontrados"}
                </p>
              )}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* Cargando */}
          {isLoading && (
            <div
              role="status"
              aria-live="polite"
              className="flex min-h-72 flex-col items-center justify-center gap-4 text-emerald-700"
            >
              <LoaderCircle size={36} className="animate-spin" />

              <p className="font-medium">
                Cargando productos...
              </p>
            </div>
          )}

          {/* Listado */}
          {!isLoading && !error && products.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Imagen */}
                  <div className="relative aspect-[4/3] overflow-hidden bg-emerald-50">
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-emerald-300">
                        <PackageSearch size={52} />
                      </div>
                    )}

                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-emerald-800 shadow-sm">
                      {product.category.name}
                    </span>
                  </div>

                  {/* Información */}
                  <div className="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                      {product.brand.name}
                    </p>

                    <h3 className="mt-2 min-h-12 text-lg font-bold text-neutral-900">
                      {product.name}
                    </h3>

                    <p className="mt-2 min-h-12 text-sm leading-6 text-neutral-500 line-clamp-2">
                      {product.description || "Conocé este producto sostenible."}
                    </p>

                    {/* Precio */}
                    <div className="mt-5 border-t border-neutral-100 pt-4">
                      <p className="text-xl font-bold text-neutral-900">
                        {formatPrice(product.price, product.currency)}
                      </p>

                      {/* Impacto ambiental */}
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700">
                          <Leaf size={15} />

                          {product.impactCalculation
                            ? formatImpact(
                                product.impactCalculation.totalCo2eKg,
                              )
                            : "Impacto sin calcular"}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            product.inStock
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          {product.inStock ? "Disponible" : "Sin stock"}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Sin resultados */}
          {!isLoading && !error && products.length === 0 && (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 px-6 text-center">
              <PackageSearch size={48} className="text-neutral-400" />

              <h3 className="mt-5 text-lg font-bold text-neutral-800">
                No encontramos productos
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-neutral-500">
                Probá modificar los filtros o realizar otra búsqueda para
                encontrar lo que necesitás.
              </p>

              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-5 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                Limpiar filtros
              </button>
            </div>
          )}

          {/* Paginación */}
          {!isLoading && pagination && pagination.totalPages > 1 && (
            <nav
              aria-label="Paginación de productos"
              className="mt-10 flex items-center justify-center gap-5"
            >
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                aria-label="Página anterior"
                className="flex size-11 items-center justify-center rounded-xl border border-neutral-200 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={20} />
              </button>

              <span className="text-sm font-medium text-neutral-700">
                Página {pagination.page} de {pagination.totalPages}
              </span>

              <button
                type="button"
                onClick={() =>
                  setPage((current) =>
                    Math.min(pagination.totalPages, current + 1),
                  )
                }
                disabled={page >= pagination.totalPages}
                aria-label="Página siguiente"
                className="flex size-11 items-center justify-center rounded-xl border border-neutral-200 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={20} />
              </button>
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}
