import type { Prisma } from "@prisma/client";
import { cartItemProductSelect } from "./cart-product.repository";

export type CartDbClient = Prisma.TransactionClient;

const cartSelect = {
  id: true,
  userId: true,
  items: {
    select: {
      productId: true,
      quantity: true,
      product: { select: cartItemProductSelect },
    },
    orderBy: { productId: "asc" as const },
  },
} satisfies Prisma.CartSelect;

export type CartRecord = Prisma.CartGetPayload<{ select: typeof cartSelect }>;

export async function findCartByUserId(
  client: CartDbClient,
  userId: string,
): Promise<CartRecord | null> {
  return client.cart.findUnique({ where: { userId }, select: cartSelect });
}

export async function getOrCreateCart(client: CartDbClient, userId: string): Promise<string> {
  const cart = await client.cart.upsert({
    where: { userId },
    create: { userId },
    update: {},
    select: { id: true },
  });
  return cart.id;
}

export async function upsertCartItem(
  client: CartDbClient,
  cartId: string,
  productId: string,
  quantity: number,
): Promise<void> {
  await client.cartItem.upsert({
    where: { cartId_productId: { cartId, productId } },
    create: { cartId, productId, quantity },
    update: { quantity },
    select: { id: true },
  });
}

export async function deleteCartItem(
  client: CartDbClient,
  cartId: string,
  productId: string,
): Promise<void> {
  await client.cartItem.deleteMany({ where: { cartId, productId } });
}

export async function clearCartItems(client: CartDbClient, cartId: string): Promise<void> {
  await client.cartItem.deleteMany({ where: { cartId } });
}

export async function findSyncOperation(
  client: CartDbClient,
  userId: string,
  operationId: string,
): Promise<boolean> {
  const operation = await client.cartSyncOperation.findUnique({
    where: { userId_operationId: { userId, operationId } },
    select: { id: true },
  });
  return operation !== null;
}

export async function createSyncOperation(
  client: CartDbClient,
  userId: string,
  operationId: string,
): Promise<void> {
  await client.cartSyncOperation.create({
    data: { userId, operationId },
    select: { id: true },
  });
}
