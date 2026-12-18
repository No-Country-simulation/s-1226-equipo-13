import type { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/prisma";
import type { FiltrosCatalogo } from "../schemas/catalog.schema";

const seleccionProducto = {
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

function construirWhere(filtros: FiltrosCatalogo): Prisma.ProductWhereInput {
  return {
    isActive: true,
    brand: { isActive: true },
    ...(filtros.categoria ? { category: { slug: filtros.categoria } } : {}),
    ...(filtros.marca ? { brand: { isActive: true, slug: filtros.marca } } : {}),
    ...(filtros.q
      ? {
          OR: [
            { name: { contains: filtros.q, mode: "insensitive" } },
            { description: { contains: filtros.q, mode: "insensitive" } },
            { brand: { name: { contains: filtros.q, mode: "insensitive" }, isActive: true } },
            { category: { name: { contains: filtros.q, mode: "insensitive" } } },
          ],
        }
      : {}),
    ...(filtros.precioMinimo !== undefined || filtros.precioMaximo !== undefined
      ? {
          price: {
            ...(filtros.precioMinimo !== undefined ? { gte: filtros.precioMinimo } : {}),
            ...(filtros.precioMaximo !== undefined ? { lte: filtros.precioMaximo } : {}),
          },
        }
      : {}),
  };
}

function construirOrden(orden: FiltrosCatalogo["orden"]): Prisma.ProductOrderByWithRelationInput[] {
  switch (orden) {
    case "precio_asc":
      return [{ price: "asc" }, { slug: "asc" }];
    case "precio_desc":
      return [{ price: "desc" }, { slug: "asc" }];
    case "nombre_asc":
      return [{ name: "asc" }, { slug: "asc" }];
    case "recientes":
      return [{ createdAt: "desc" }, { slug: "asc" }];
  }
}

export async function buscarProductos(filtros: FiltrosCatalogo) {
  const prisma = getPrisma();
  const where = construirWhere(filtros);
  const porPagina = 12;

  const [total, productos] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      select: seleccionProducto,
      orderBy: construirOrden(filtros.orden),
      skip: (filtros.pagina - 1) * porPagina,
      take: porPagina,
    }),
  ]);

  return { productos, total, porPagina };
}

export async function buscarProductoActivoPorSlug(slug: string) {
  return getPrisma().product.findFirst({
    where: { slug, isActive: true, brand: { isActive: true } },
    select: seleccionProducto,
  });
}
