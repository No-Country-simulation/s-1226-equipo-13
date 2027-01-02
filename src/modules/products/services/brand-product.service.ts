import { Prisma } from "@prisma/client";
import type { AuthUser } from "@/modules/auth";
import { resolveBrandScope } from "@/modules/brands";
import {
  type BrandProductRecord,
  createBrandProductRecord,
  findBrandProductById,
  findBrandProducts,
  findProductIdBySlug,
  findScopedProduct,
  updateBrandProductRecord,
} from "../repositories/brand-product.repository";
import { findCategoryById } from "../repositories/category.repository";
import type {
  BrandProductListQuery,
  CreateBrandProductInput,
  UpdateBrandProductInput,
} from "../schemas/brand-product.schema";
import { slugifyProductName } from "./product-slug.service";

export class BrandProductNotFoundError extends Error {
  constructor(productId: string) {
    super(`Product "${productId}" was not found.`);
    this.name = "BrandProductNotFoundError";
  }
}

export class BrandProductSlugConflictError extends Error {
  constructor(slug: string) {
    super(`A product with slug "${slug}" already exists.`);
    this.name = "BrandProductSlugConflictError";
  }
}

export class BrandProductCategoryNotFoundError extends Error {
  constructor(categoryId: string) {
    super(`Category "${categoryId}" was not found.`);
    this.name = "BrandProductCategoryNotFoundError";
  }
}

export type BrandProduct = {
  id: string;
  brandId: string;
  name: string;
  slug: string;
  description: string | null;
  price: string;
  currency: string;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  category: { id: string; name: string; slug: string };
  inventory: { quantity: number; reserved: number; available: number } | null;
};

function serializeBrandProduct(product: BrandProductRecord): BrandProduct {
  const inventory = product.inventory;

  return {
    id: product.id,
    brandId: product.brandId,
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: product.price.toFixed(2),
    currency: product.currency,
    imageUrl: product.imageUrl,
    isActive: product.isActive,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
    category: product.category,
    inventory: inventory
      ? {
          quantity: inventory.quantity,
          reserved: inventory.reserved,
          available: Math.max(0, inventory.quantity - inventory.reserved),
        }
      : null,
  };
}

async function assertCategoryExists(categoryId: string): Promise<void> {
  const category = await findCategoryById(categoryId);
  if (!category) {
    throw new BrandProductCategoryNotFoundError(categoryId);
  }
}

function isUniqueConstraintError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

async function assertSlugAvailable(slug: string, excludeProductId?: string): Promise<void> {
  const existing = await findProductIdBySlug(slug);
  if (existing && existing.id !== excludeProductId) {
    throw new BrandProductSlugConflictError(slug);
  }
}

/**
 * Product collections always need a concrete brand: `BRAND_MANAGER` gets their membership brand
 * and `ADMIN` must pass `brandId`.
 */
export async function listBrandProducts(
  filters: BrandProductListQuery,
  user: AuthUser,
): Promise<{
  data: BrandProduct[];
  pagination: { page: number; perPage: number; total: number; totalPages: number };
}> {
  const scope = await resolveBrandScope(user, {
    requestedBrandId: filters.brandId ?? null,
    requireBrand: true,
  });

  if (scope.brandId === null) {
    throw new Error("Brand scope resolution did not return a brand for a brand collection.");
  }

  const { products, total, perPage } = await findBrandProducts({
    brandId: scope.brandId,
    page: filters.page,
    isActive: filters.isActive,
  });

  return {
    data: products.map(serializeBrandProduct),
    pagination: {
      page: filters.page,
      perPage,
      total,
      totalPages: Math.ceil(total / perPage),
    },
  };
}

/** Foreign or missing product ids resolve to the same `404`, never revealing other brands. */
export async function getBrandProduct(
  productId: string,
  user: AuthUser,
  requestedBrandId?: string | null,
): Promise<BrandProduct> {
  const scope = await resolveBrandScope(user, { requestedBrandId });

  const product = await findBrandProductById(productId, scope.brandId);
  if (!product) {
    throw new BrandProductNotFoundError(productId);
  }

  return serializeBrandProduct(product);
}

export async function createBrandProduct(
  input: CreateBrandProductInput,
  user: AuthUser,
  requestedBrandId?: string | null,
): Promise<BrandProduct> {
  const scope = await resolveBrandScope(user, { requestedBrandId, requireBrand: true });

  if (scope.brandId === null) {
    throw new Error("Brand scope resolution did not return a brand for a brand collection.");
  }

  await assertCategoryExists(input.categoryId);

  const slug = input.slug ?? slugifyProductName(input.name);
  await assertSlugAvailable(slug);

  let created: BrandProductRecord;
  try {
    created = await createBrandProductRecord({
      brandId: scope.brandId,
      categoryId: input.categoryId,
      name: input.name,
      slug,
      description: input.description ?? null,
      price: input.price,
      currency: input.currency,
      imageUrl: input.imageUrl ?? null,
      isActive: input.isActive ?? true,
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new BrandProductSlugConflictError(slug);
    }
    throw error;
  }

  return serializeBrandProduct(created);
}

export async function updateBrandProduct(
  productId: string,
  input: UpdateBrandProductInput,
  user: AuthUser,
  requestedBrandId?: string | null,
): Promise<BrandProduct> {
  const scope = await resolveBrandScope(user, { requestedBrandId });

  const scoped = await findScopedProduct(productId, scope.brandId);
  if (!scoped) {
    throw new BrandProductNotFoundError(productId);
  }

  if (input.categoryId !== undefined) {
    await assertCategoryExists(input.categoryId);
  }

  if (input.slug !== undefined) {
    await assertSlugAvailable(input.slug, productId);
  }

  const data: Prisma.ProductUncheckedUpdateManyInput = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.slug !== undefined) data.slug = input.slug;
  if (input.categoryId !== undefined) data.categoryId = input.categoryId;
  if (input.description !== undefined) data.description = input.description;
  if (input.price !== undefined) data.price = input.price;
  if (input.currency !== undefined) data.currency = input.currency;
  if (input.imageUrl !== undefined) data.imageUrl = input.imageUrl;
  if (input.isActive !== undefined) data.isActive = input.isActive;

  let updated: BrandProductRecord | null;
  try {
    updated = await updateBrandProductRecord(productId, scope.brandId, data);
  } catch (error) {
    if (isUniqueConstraintError(error) && input.slug !== undefined) {
      throw new BrandProductSlugConflictError(input.slug);
    }
    throw error;
  }

  if (!updated) {
    throw new BrandProductNotFoundError(productId);
  }

  return serializeBrandProduct(updated);
}

/** Logical delete: order snapshots and impact history stay consistent, the catalog hides it. */
export async function deactivateBrandProduct(
  productId: string,
  user: AuthUser,
  requestedBrandId?: string | null,
): Promise<BrandProduct> {
  const scope = await resolveBrandScope(user, { requestedBrandId });

  const scoped = await findScopedProduct(productId, scope.brandId);
  if (!scoped) {
    throw new BrandProductNotFoundError(productId);
  }

  const updated = await updateBrandProductRecord(productId, scope.brandId, { isActive: false });
  if (!updated) {
    throw new BrandProductNotFoundError(productId);
  }

  return serializeBrandProduct(updated);
}
