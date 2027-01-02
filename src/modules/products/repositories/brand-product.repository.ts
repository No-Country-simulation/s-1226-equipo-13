import type { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/prisma";

export const BRAND_PRODUCTS_PER_PAGE = 12;

const brandProductSelect = {
  id: true,
  brandId: true,
  categoryId: true,
  name: true,
  slug: true,
  description: true,
  price: true,
  currency: true,
  imageUrl: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  category: { select: { id: true, name: true, slug: true } },
  inventory: { select: { quantity: true, reserved: true } },
} satisfies Prisma.ProductSelect;

export type BrandProductRecord = Prisma.ProductGetPayload<{ select: typeof brandProductSelect }>;

function brandScopeWhere(brandId: string | null): Prisma.ProductWhereInput {
  return brandId === null ? {} : { brandId };
}

export async function findBrandProducts(params: {
  brandId: string;
  page: number;
  isActive?: boolean;
}) {
  const prisma = getPrisma();
  const where: Prisma.ProductWhereInput = {
    brandId: params.brandId,
    ...(params.isActive === undefined ? {} : { isActive: params.isActive }),
  };

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      select: brandProductSelect,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: (params.page - 1) * BRAND_PRODUCTS_PER_PAGE,
      take: BRAND_PRODUCTS_PER_PAGE,
    }),
  ]);

  return { products, total, perPage: BRAND_PRODUCTS_PER_PAGE };
}

/** Minimal brand-scoped lookup used by stock and profile routes to reject foreign ids. */
export async function findScopedProduct(productId: string, brandId: string | null) {
  return getPrisma().product.findFirst({
    where: { id: productId, ...brandScopeWhere(brandId) },
    select: { id: true, brandId: true },
  });
}

export async function findBrandProductById(productId: string, brandId: string | null) {
  return getPrisma().product.findFirst({
    where: { id: productId, ...brandScopeWhere(brandId) },
    select: brandProductSelect,
  });
}

export async function findProductIdBySlug(slug: string) {
  return getPrisma().product.findUnique({
    where: { slug },
    select: { id: true },
  });
}

export async function createBrandProductRecord(input: {
  brandId: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string | null;
  price: string;
  currency: string;
  imageUrl: string | null;
  isActive: boolean;
}) {
  return getPrisma().$transaction((tx) =>
    tx.product.create({
      data: {
        brandId: input.brandId,
        categoryId: input.categoryId,
        name: input.name,
        slug: input.slug,
        description: input.description,
        price: input.price,
        currency: input.currency,
        imageUrl: input.imageUrl,
        isActive: input.isActive,
        inventory: { create: { quantity: 0 } },
      },
      select: brandProductSelect,
    }),
  );
}

/**
 * Brand-scoped write. The brand filter is part of the update predicate itself, so a foreign or
 * missing id updates zero rows and is reported as not found.
 */
export async function updateBrandProductRecord(
  productId: string,
  brandId: string | null,
  data: Prisma.ProductUncheckedUpdateManyInput,
) {
  const prisma = getPrisma();
  const where: Prisma.ProductWhereInput = { id: productId, ...brandScopeWhere(brandId) };
  const result = await prisma.product.updateMany({ where, data });

  if (result.count === 0) {
    return null;
  }

  return prisma.product.findFirst({ where, select: brandProductSelect });
}
