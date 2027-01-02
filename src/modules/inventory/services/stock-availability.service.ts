import type { BrandInventory } from "../schemas/brand-inventory.schema";
import type { StockAvailabilityItem } from "../schemas/inventory.schema";

export type StockRequestItem = {
  productId: string;
  quantity: number;
};

export type StockSnapshot = {
  productId: string;
  quantity: number;
  reserved: number;
  sellable: boolean;
};

/**
 * Evaluates requested quantities against the current inventory snapshot. Availability is
 * always derived as `max(0, quantity - reserved)` and unknown or non-sellable products report
 * zero, never a defaulted or client-provided value.
 */
export function evaluateStockAvailability(
  items: StockRequestItem[],
  snapshots: StockSnapshot[],
): StockAvailabilityItem[] {
  const snapshotByProductId = new Map(snapshots.map((snapshot) => [snapshot.productId, snapshot]));

  return items.map((item) => {
    const snapshot = snapshotByProductId.get(item.productId);
    const available =
      snapshot?.sellable === true ? Math.max(0, snapshot.quantity - snapshot.reserved) : 0;

    return {
      productId: item.productId,
      requested: item.quantity,
      available,
      sufficient: available >= item.quantity,
    };
  });
}

export function findInsufficientItems(items: StockAvailabilityItem[]): StockAvailabilityItem[] {
  return items.filter((item) => !item.sufficient);
}

/** Brand-facing stock view: `available` is always derived, never stored nor trusted from input. */
export function buildInventorySnapshot(quantity: number, reserved: number): BrandInventory {
  return { quantity, reserved, available: Math.max(0, quantity - reserved) };
}

/** A brand can raise or lower stock, but never below the units already held by reservations. */
export function canSetInventoryQuantity(quantity: number, reserved: number): boolean {
  return quantity >= reserved;
}
