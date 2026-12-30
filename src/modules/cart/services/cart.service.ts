import { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/prisma";
import {
  evaluateStockAvailability,
  findInsufficientItems,
  findStockSnapshots,
  InsufficientStockError,
  type InsufficientStockItem,
  type StockAvailabilityItem,
  validateStock,
} from "@/modules/inventory";
import {
  type CartDbClient,
  clearCartItems,
  createSyncOperation,
  deleteCartItem,
  findCartByUserId,
  findSyncOperation,
  getOrCreateCart,
  upsertCartItem,
} from "../repositories/cart.repository";
import type { AddCartItemInput, CartResponse, SyncCartInput } from "../schemas/cart.schema";
import { CartConflictError, CartItemNotFoundError } from "./cart.errors";
import { mergeCartQuantities, type QuantityEntry } from "./cart-merge";
import { EMPTY_CART, serializeCart } from "./cart-serialization";

const MAX_ATTEMPTS = 3;

function toInsufficientItems(items: StockAvailabilityItem[]): InsufficientStockItem[] {
  return items.map((item) => ({
    productId: item.productId,
    requested: item.requested,
    available: item.available,
  }));
}

async function assertStockAvailable(client: CartDbClient, items: QuantityEntry[]): Promise<void> {
  if (items.length === 0) return;

  const snapshots = await findStockSnapshots(
    client,
    items.map((item) => item.productId),
  );
  const insufficient = findInsufficientItems(evaluateStockAvailability(items, snapshots));
  if (insufficient.length > 0) {
    throw new InsufficientStockError(toInsufficientItems(insufficient));
  }
}

function isRetryableTransactionError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    (error.code === "P2034" || error.code === "P2002")
  );
}

async function runSerializable<T>(fn: (tx: CartDbClient) => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await getPrisma().$transaction(fn, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      });
    } catch (error) {
      if (attempt >= MAX_ATTEMPTS || !isRetryableTransactionError(error)) throw error;
      await new Promise((resolve) => setTimeout(resolve, 20 * 2 ** attempt));
    }
  }
}

async function readCart(client: CartDbClient, userId: string): Promise<CartResponse> {
  return serializeCart(await findCartByUserId(client, userId));
}

export async function getCart(userId: string): Promise<CartResponse> {
  return readCart(getPrisma(), userId);
}

export async function addItem(userId: string, input: AddCartItemInput): Promise<CartResponse> {
  return runSerializable(async (tx) => {
    const cartId = await getOrCreateCart(tx, userId);
    const existing = await findCartByUserId(tx, userId);
    const currentQuantity =
      existing?.items.find((item) => item.productId === input.productId)?.quantity ?? 0;
    const desiredQuantity = currentQuantity + input.quantity;

    await assertStockAvailable(tx, [{ productId: input.productId, quantity: desiredQuantity }]);
    await upsertCartItem(tx, cartId, input.productId, desiredQuantity);
    return readCart(tx, userId);
  });
}

export async function updateItem(
  userId: string,
  productId: string,
  quantity: number,
): Promise<CartResponse> {
  return runSerializable(async (tx) => {
    const existing = await findCartByUserId(tx, userId);
    if (!existing?.items.some((item) => item.productId === productId)) {
      throw new CartItemNotFoundError(productId);
    }

    await assertStockAvailable(tx, [{ productId, quantity }]);
    await upsertCartItem(tx, existing.id, productId, quantity);
    return readCart(tx, userId);
  });
}

export async function removeItem(userId: string, productId: string): Promise<CartResponse> {
  return runSerializable(async (tx) => {
    const existing = await findCartByUserId(tx, userId);
    if (existing) {
      await deleteCartItem(tx, existing.id, productId);
    }
    return readCart(tx, userId);
  });
}

export async function clearCart(userId: string): Promise<CartResponse> {
  return runSerializable(async (tx) => {
    const existing = await findCartByUserId(tx, userId);
    if (existing) {
      await clearCartItems(tx, existing.id);
    }
    return EMPTY_CART;
  });
}

/**
 * Merges the guest cart into the authenticated cart exactly once per `operationId`.
 * All quantities are validated against live stock inside a SERIALIZABLE transaction,
 * so an insufficient item rejects the whole operation without partial writes.
 */
export async function syncCart(userId: string, input: SyncCartInput): Promise<CartResponse> {
  if (input.items.length > 0) {
    await validateStock(input.items);
  }

  try {
    return await runSerializable(async (tx) => {
      if (await findSyncOperation(tx, userId, input.operationId)) {
        return readCart(tx, userId);
      }

      const cartId = await getOrCreateCart(tx, userId);
      const existing = await findCartByUserId(tx, userId);
      const currentItems: QuantityEntry[] = (existing?.items ?? []).map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      }));
      const merged = mergeCartQuantities(currentItems, input.items);

      await assertStockAvailable(tx, merged);

      for (const item of merged) {
        await upsertCartItem(tx, cartId, item.productId, item.quantity);
      }
      await createSyncOperation(tx, userId, input.operationId);
      return readCart(tx, userId);
    });
  } catch (error) {
    if (isRetryableTransactionError(error)) throw new CartConflictError();
    throw error;
  }
}
