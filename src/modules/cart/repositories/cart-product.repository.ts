import type { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/prisma";

export const cartItemProductSelect = {
  id: true,
  name: true,
  slug: true,
  price: true,
  currency: true,
  imageUrl: true,
  isActive: true,
  brand: { select: { name: true, isActive: true } },
  inventory: { select: { quantity: true, reserved: true } },
  impactCalculations: {
    take: 1,
    orderBy: { calculatedAt: "desc" as const },
    select: { totalCo2e: true },
  },
} satisfies Prisma.ProductSelect;

export type CartItemProduct = Prisma.ProductGetPayload<{ select: typeof cartItemProductSelect }>;

export async function findCartProducts(productIds: string[]): Promise<CartItemProduct[]> {
  if (productIds.length === 0) return [];
  return getPrisma().product.findMany({
    where: { id: { in: productIds } },
    select: cartItemProductSelect,
  });
}

export type CartEntry = {
  productId: string;
  quantity: number;
  product: CartItemProduct | null;
};
