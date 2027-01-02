import type { Prisma } from "@prisma/client";
import type { InventoryItemInput } from "../schemas/inventory.schema";
import {
  canSetInventoryQuantity,
  type StockSnapshot,
} from "../services/stock-availability.service";

export type InventoryDbClient = Prisma.TransactionClient;

const reservationSelect = {
  id: true,
  userId: true,
  status: true,
  expiresAt: true,
  createdAt: true,
  items: {
    select: { productId: true, quantity: true },
    orderBy: { productId: "asc" as const },
  },
} satisfies Prisma.StockReservationSelect;

export type ReservationRecord = Prisma.StockReservationGetPayload<{
  select: typeof reservationSelect;
}>;

export async function findStockSnapshots(
  client: InventoryDbClient,
  productIds: string[],
): Promise<StockSnapshot[]> {
  const products = await client.product.findMany({
    where: { id: { in: productIds } },
    select: {
      id: true,
      isActive: true,
      brand: { select: { isActive: true } },
      inventory: { select: { quantity: true, reserved: true } },
    },
  });

  return products.map((product) => ({
    productId: product.id,
    quantity: product.inventory?.quantity ?? 0,
    reserved: product.inventory?.reserved ?? 0,
    sellable: product.isActive && product.brand.isActive && product.inventory !== null,
  }));
}

/**
 * Atomically adds a hold to `inventory.reserved` only when the remaining available quantity
 * covers the request. Returns false when the row does not exist or stock is insufficient.
 */
export async function reserveInventoryQuantity(
  client: InventoryDbClient,
  productId: string,
  quantity: number,
): Promise<boolean> {
  const affected = await client.$executeRaw`
    UPDATE "inventory"
    SET "reserved" = "reserved" + ${quantity},
        "updated_at" = NOW()
    WHERE "product_id" = ${productId}
      AND "quantity" - "reserved" >= ${quantity}
  `;

  return affected === 1;
}

/** Releases a hold without touching `quantity`; clamped so `reserved` never goes negative. */
export async function releaseReservedQuantity(
  client: InventoryDbClient,
  productId: string,
  quantity: number,
): Promise<void> {
  await client.$executeRaw`
    UPDATE "inventory"
    SET "reserved" = GREATEST("reserved" - ${quantity}, 0),
        "updated_at" = NOW()
    WHERE "product_id" = ${productId}
  `;
}

/**
 * Converts a reserved hold into a sale: atomically decrements both `quantity` and `reserved`.
 * Returns false if the inventory row cannot back the reserved units.
 */
export async function confirmReservedQuantity(
  client: InventoryDbClient,
  productId: string,
  quantity: number,
): Promise<boolean> {
  const affected = await client.$executeRaw`
    UPDATE "inventory"
    SET "quantity" = "quantity" - ${quantity},
        "reserved" = GREATEST("reserved" - ${quantity}, 0),
        "updated_at" = NOW()
    WHERE "product_id" = ${productId}
      AND "quantity" >= ${quantity}
      AND "reserved" >= ${quantity}
  `;

  return affected === 1;
}

export async function findExpiredActiveReservations(
  client: InventoryDbClient,
  now: Date,
): Promise<Array<{ id: string; items: Array<{ productId: string; quantity: number }> }>> {
  return client.stockReservation.findMany({
    where: { status: "ACTIVE", expiresAt: { lte: now } },
    select: {
      id: true,
      items: { select: { productId: true, quantity: true } },
    },
    orderBy: [{ expiresAt: "asc" }, { id: "asc" }],
  });
}

/** Flips an expired ACTIVE reservation to EXPIRED; returns true only for the winning caller. */
export async function expireActiveReservation(
  client: InventoryDbClient,
  id: string,
  now: Date,
): Promise<boolean> {
  const result = await client.stockReservation.updateMany({
    where: { id, status: "ACTIVE", expiresAt: { lte: now } },
    data: { status: "EXPIRED" },
  });

  return result.count === 1;
}

/** Confirms an ACTIVE unexpired reservation; returns true only for the winning caller. */
export async function confirmActiveReservation(
  client: InventoryDbClient,
  id: string,
  now: Date,
): Promise<boolean> {
  const result = await client.stockReservation.updateMany({
    where: { id, status: "ACTIVE", expiresAt: { gt: now } },
    data: { status: "CONFIRMED" },
  });

  return result.count === 1;
}

/** Releases an ACTIVE reservation; returns true only for the winning caller. */
export async function releaseActiveReservation(
  client: InventoryDbClient,
  id: string,
): Promise<boolean> {
  const result = await client.stockReservation.updateMany({
    where: { id, status: "ACTIVE" },
    data: { status: "RELEASED" },
  });

  return result.count === 1;
}

export async function findReservationById(
  client: InventoryDbClient,
  id: string,
): Promise<ReservationRecord | null> {
  return client.stockReservation.findUnique({
    where: { id },
    select: reservationSelect,
  });
}

export async function createReservationRecord(
  client: InventoryDbClient,
  input: { userId: string; expiresAt: Date; items: InventoryItemInput[] },
): Promise<ReservationRecord> {
  return client.stockReservation.create({
    data: {
      userId: input.userId,
      expiresAt: input.expiresAt,
      items: {
        create: input.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      },
    },
    select: reservationSelect,
  });
}

export type SetBrandInventoryResult =
  | { status: "not-found" }
  | { status: "below-reserved" }
  | { status: "updated"; inventory: { quantity: number; reserved: number } };

export async function findBrandInventoryRecord(client: InventoryDbClient, productId: string) {
  return client.inventory.findUnique({
    where: { productId },
    select: { quantity: true, reserved: true },
  });
}

/**
 * Brand-scoped absolute stock write. The product must belong to the resolved brand (foreign ids
 * are reported as not found) and the new quantity can never drop below the reserved units.
 */
export async function setBrandInventoryQuantity(
  client: InventoryDbClient,
  input: { productId: string; brandId: string | null; quantity: number },
): Promise<SetBrandInventoryResult> {
  const product = await client.product.findFirst({
    where: {
      id: input.productId,
      ...(input.brandId === null ? {} : { brandId: input.brandId }),
    },
    select: { id: true },
  });

  if (!product) {
    return { status: "not-found" };
  }

  const existing = await client.inventory.findUnique({
    where: { productId: input.productId },
    select: { reserved: true },
  });

  if (!existing) {
    const created = await client.inventory.create({
      data: { productId: input.productId, quantity: input.quantity, reserved: 0 },
      select: { quantity: true, reserved: true },
    });

    return { status: "updated", inventory: created };
  }

  if (!canSetInventoryQuantity(input.quantity, existing.reserved)) {
    return { status: "below-reserved" };
  }

  const updated = await client.inventory.updateMany({
    where: { productId: input.productId, reserved: { lte: input.quantity } },
    data: { quantity: input.quantity },
  });

  if (updated.count === 0) {
    return { status: "below-reserved" };
  }

  const current = await client.inventory.findUniqueOrThrow({
    where: { productId: input.productId },
    select: { quantity: true, reserved: true },
  });

  return { status: "updated", inventory: current };
}
