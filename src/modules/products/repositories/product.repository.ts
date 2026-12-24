import type { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/prisma";
import type { CatalogFilters } from "../schemas/catalog.schema";

const productSelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  price: true,
  currency: true,
  imageUrl: true,
  createdAt: true,
  brand: { select: { name: true, slug: true } },
  category: { select: { name: true, slug: true } },
  inventory: { select: { quantity: true, reserved: true } },
  environmentalProfile: {
    select: {
      recycledMaterials: true,
      originCountry: true,
      carbonFootprintKg: true,
      waterUsageLiters: true,
      energyUsageKwh: true,
      packagingType: true,
      transportDistanceKm: true,
      sourceType: true,
      notes: true,
    },
  },
  impactCalculations: {
    take: 1,
    orderBy: { calculatedAt: "desc" as const },
    select: {
      productionCo2e: true,
      transportCo2e: true,
      packagingCo2e: true,
      totalCo2e: true,
      formulaVersion: true,
      calculatedAt: true,
    },
  },
} satisfies Prisma.ProductSelect;

function buildProductWhere(filters: CatalogFilters): Prisma.ProductWhereInput {
  return {
    isActive: true,
    brand: { isActive: true },
    ...(filters.category ? { category: { slug: filters.category } } : {}),
    ...(filters.brand ? { brand: { isActive: true, slug: filters.brand } } : {}),
    ...(filters.q
      ? {
          OR: [
            { name: { contains: filters.q, mode: "insensitive" } },
            { description: { contains: filters.q, mode: "insensitive" } },
            { brand: { name: { contains: filters.q, mode: "insensitive" }, isActive: true } },
            { category: { name: { contains: filters.q, mode: "insensitive" } } },
          ],
        }
      : {}),
    ...(filters.minPrice !== undefined || filters.maxPrice !== undefined
      ? {
          price: {
            ...(filters.minPrice !== undefined ? { gte: filters.minPrice } : {}),
            ...(filters.maxPrice !== undefined ? { lte: filters.maxPrice } : {}),
          },
        }
      : {}),
  };
}

function buildProductOrder(sort: CatalogFilters["sort"]): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "price_asc":
      return [{ price: "asc" }, { slug: "asc" }];
    case "price_desc":
      return [{ price: "desc" }, { slug: "asc" }];
    case "name_asc":
      return [{ name: "asc" }, { slug: "asc" }];
    case "recent":
      return [{ createdAt: "desc" }, { slug: "asc" }];
  }
}

export async function findProducts(filters: CatalogFilters) {
  const prisma = getPrisma();
  const where = buildProductWhere(filters);
  const perPage = filters.perPage;

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      select: productSelect,
      orderBy: buildProductOrder(filters.sort),
      skip: (filters.page - 1) * perPage,
      take: perPage,
    }),
  ]);

  return { products, total, perPage };
}

export async function findActiveProductBySlug(slug: string) {
  return getPrisma().product.findFirst({
    where: { slug, isActive: true, brand: { isActive: true } },
    select: productSelect,
  });
}
