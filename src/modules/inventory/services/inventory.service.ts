import { getPrisma } from "@/lib/prisma";
import type { AuthUser } from "@/modules/auth";
import {
  confirmActiveReservation,
  confirmReservedQuantity,
  createReservationRecord,
  expireActiveReservation,
  findExpiredActiveReservations,
  findReservationById,
  findStockSnapshots,
  type InventoryDbClient,
  type ReservationRecord,
  releaseActiveReservation,
  releaseReservedQuantity,
  reserveInventoryQuantity,
} from "../repositories/inventory.repository";
import {
  type InventoryItemInput,
  type Reservation,
  reservationSchema,
  type StockAvailabilityItem,
  type StockValidationResult,
  stockValidationResultSchema,
} from "../schemas/inventory.schema";
import {
  InsufficientStockError,
  type InsufficientStockItem,
  ReservationForbiddenError,
  ReservationNotFoundError,
  ReservationStateError,
} from "./inventory.errors";
import { evaluateStockAvailability, findInsufficientItems } from "./stock-availability.service";

/** Holds created by `POST /api/inventory/reservations` live for 15 minutes before lazy expiry. */
export const RESERVATION_TTL_MINUTES = 15;

export function requireInventoryAdmin(user: AuthUser): void {
  if (user.role !== "ADMIN") {
    throw new ReservationForbiddenError();
  }
}

function sortItemsByProductId<T extends { productId: string }>(items: T[]): T[] {
  return [...items].sort((left, right) => left.productId.localeCompare(right.productId));
}

function toInsufficientItems(items: StockAvailabilityItem[]): InsufficientStockItem[] {
  return items.map((item) => ({
    productId: item.productId,
    requested: item.requested,
    available: item.available,
  }));
}

function serializeReservation(record: ReservationRecord): Reservation {
  return reservationSchema.parse({
    id: record.id,
    userId: record.userId,
    status: record.status,
    expiresAt: record.expiresAt.toISOString(),
    createdAt: record.createdAt.toISOString(),
    items: record.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    })),
  });
}

function assertCanAccessReservation(record: ReservationRecord, user: AuthUser): void {
  if (record.userId !== user.id && user.role !== "ADMIN") {
    throw new ReservationForbiddenError();
  }
}

/**
 * Lazily expires ACTIVE reservations whose TTL elapsed, releasing their reserved units.
 * The status flip is conditional, so only the winning caller decrements `inventory.reserved`.
 */
async function expireActiveReservations(client: InventoryDbClient, now: Date): Promise<void> {
  const expired = await findExpiredActiveReservations(client, now);

  for (const reservation of expired) {
    const transitioned = await expireActiveReservation(client, reservation.id, now);
    if (!transitioned) continue;

    for (const item of sortItemsByProductId(reservation.items)) {
      await releaseReservedQuantity(client, item.productId, item.quantity);
    }
  }
}

/** Read-only stock validation; expired holds are released first so availability is current. */
export async function validateStock(items: InventoryItemInput[]): Promise<StockValidationResult> {
  const now = new Date();
  const prisma = getPrisma();
  await prisma.$transaction((tx) => expireActiveReservations(tx, now));

  const snapshots = await findStockSnapshots(
    prisma,
    items.map((item) => item.productId),
  );
  const evaluated = evaluateStockAvailability(items, snapshots);
  const insufficient = findInsufficientItems(evaluated);

  if (insufficient.length > 0) {
    throw new InsufficientStockError(toInsufficientItems(insufficient));
  }

  return stockValidationResultSchema.parse({ available: true, items: evaluated });
}

/**
 * Creates an all-or-nothing reservation: every item is reserved atomically or none is.
 * Item rows are updated in product-id order to avoid deadlocks between concurrent requests.
 */
export async function createReservation(
  userId: string,
  items: InventoryItemInput[],
): Promise<Reservation> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + RESERVATION_TTL_MINUTES * 60_000);
  const orderedItems = sortItemsByProductId(items);
  const prisma = getPrisma();
  await prisma.$transaction((tx) => expireActiveReservations(tx, now));

  return prisma.$transaction(async (tx) => {
    const snapshots = await findStockSnapshots(
      tx,
      orderedItems.map((item) => item.productId),
    );
    const insufficient = findInsufficientItems(evaluateStockAvailability(orderedItems, snapshots));

    if (insufficient.length > 0) {
      throw new InsufficientStockError(toInsufficientItems(insufficient));
    }

    for (const item of orderedItems) {
      const reserved = await reserveInventoryQuantity(tx, item.productId, item.quantity);
      if (reserved) continue;

      const current = await findStockSnapshots(tx, [item.productId]);
      const [availability] = evaluateStockAvailability([item], current);
      throw new InsufficientStockError([
        {
          productId: item.productId,
          requested: item.quantity,
          available: availability?.available ?? 0,
        },
      ]);
    }

    const created = await createReservationRecord(tx, {
      userId,
      expiresAt,
      items: orderedItems,
    });
    return serializeReservation(created);
  });
}

export async function getReservation(id: string, user: AuthUser): Promise<Reservation> {
  const now = new Date();
  const prisma = getPrisma();
  await prisma.$transaction((tx) => expireActiveReservations(tx, now));

  const reservation = await findReservationById(prisma, id);
  if (!reservation) {
    throw new ReservationNotFoundError(id);
  }

  assertCanAccessReservation(reservation, user);
  return serializeReservation(reservation);
}

/**
 * Confirms a reservation for payment approval: atomically decrements `quantity` and `reserved`.
 * Idempotent for an already CONFIRMED reservation; RELEASED/EXPIRED reservations conflict.
 */
export async function confirmReservation(id: string, user: AuthUser): Promise<Reservation> {
  requireInventoryAdmin(user);

  const now = new Date();
  const prisma = getPrisma();
  await prisma.$transaction((tx) => expireActiveReservations(tx, now));

  return prisma.$transaction(async (tx) => {
    const existing = await findReservationById(tx, id);
    if (!existing) {
      throw new ReservationNotFoundError(id);
    }

    if (existing.status === "CONFIRMED") {
      return serializeReservation(existing);
    }
    if (existing.status !== "ACTIVE") {
      throw new ReservationStateError(existing.status);
    }
    if (existing.expiresAt.getTime() <= now.getTime()) {
      throw new ReservationStateError("EXPIRED");
    }

    const transitioned = await confirmActiveReservation(tx, id, now);
    if (!transitioned) {
      const current = await findReservationById(tx, id);
      if (!current) {
        throw new ReservationNotFoundError(id);
      }
      if (current.status === "CONFIRMED") {
        return serializeReservation(current);
      }
      throw new ReservationStateError(current.status);
    }

    for (const item of sortItemsByProductId(existing.items)) {
      const confirmed = await confirmReservedQuantity(tx, item.productId, item.quantity);
      if (!confirmed) {
        throw new Error(
          `Inventory state is inconsistent for reserved product "${item.productId}".`,
        );
      }
    }

    const updated = await findReservationById(tx, id);
    if (!updated) {
      throw new ReservationNotFoundError(id);
    }
    return serializeReservation(updated);
  });
}

/**
 * Releases an ACTIVE reservation back to available stock. Idempotent for RELEASED/EXPIRED;
 * a CONFIRMED reservation conflicts because the sale already consumed the stock.
 */
export async function releaseReservation(id: string, user: AuthUser): Promise<Reservation> {
  const now = new Date();
  const prisma = getPrisma();
  await prisma.$transaction((tx) => expireActiveReservations(tx, now));

  return prisma.$transaction(async (tx) => {
    const existing = await findReservationById(tx, id);
    if (!existing) {
      throw new ReservationNotFoundError(id);
    }

    assertCanAccessReservation(existing, user);

    if (existing.status === "RELEASED" || existing.status === "EXPIRED") {
      return serializeReservation(existing);
    }
    if (existing.status === "CONFIRMED") {
      throw new ReservationStateError("CONFIRMED");
    }

    const transitioned = await releaseActiveReservation(tx, id);
    if (!transitioned) {
      const current = await findReservationById(tx, id);
      if (!current) {
        throw new ReservationNotFoundError(id);
      }
      if (current.status === "RELEASED" || current.status === "EXPIRED") {
        return serializeReservation(current);
      }
      throw new ReservationStateError(current.status);
    }

    for (const item of sortItemsByProductId(existing.items)) {
      await releaseReservedQuantity(tx, item.productId, item.quantity);
    }

    const updated = await findReservationById(tx, id);
    if (!updated) {
      throw new ReservationNotFoundError(id);
    }
    return serializeReservation(updated);
  });
}
