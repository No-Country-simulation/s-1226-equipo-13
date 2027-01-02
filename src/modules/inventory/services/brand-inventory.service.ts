import { getPrisma } from "@/lib/prisma";
import type { AuthUser } from "@/modules/auth";
import { resolveBrandScope } from "@/modules/brands";
import { BrandProductNotFoundError, findScopedProduct } from "@/modules/products";
import {
  findBrandInventoryRecord,
  setBrandInventoryQuantity,
} from "../repositories/inventory.repository";
import { type BrandInventory, brandInventorySchema } from "../schemas/brand-inventory.schema";
import { buildInventorySnapshot } from "./stock-availability.service";

export class BrandInventoryConflictError extends Error {
  constructor() {
    super("The stock quantity cannot be lower than the reserved stock.");
    this.name = "BrandInventoryConflictError";
  }
}

/** Missing inventory rows read as empty stock; `available` is always derived on the server. */
export async function getBrandProductInventory(
  productId: string,
  user: AuthUser,
  requestedBrandId?: string | null,
): Promise<BrandInventory> {
  const scope = await resolveBrandScope(user, { requestedBrandId });

  const scoped = await findScopedProduct(productId, scope.brandId);
  if (!scoped) {
    throw new BrandProductNotFoundError(productId);
  }

  const record = await findBrandInventoryRecord(getPrisma(), productId);
  return brandInventorySchema.parse(
    buildInventorySnapshot(record?.quantity ?? 0, record?.reserved ?? 0),
  );
}

export async function setBrandProductInventory(
  productId: string,
  quantity: number,
  user: AuthUser,
  requestedBrandId?: string | null,
): Promise<BrandInventory> {
  const scope = await resolveBrandScope(user, { requestedBrandId });

  const result = await getPrisma().$transaction((tx) =>
    setBrandInventoryQuantity(tx, { productId, brandId: scope.brandId, quantity }),
  );

  if (result.status === "not-found") {
    throw new BrandProductNotFoundError(productId);
  }

  if (result.status === "below-reserved") {
    throw new BrandInventoryConflictError();
  }

  return brandInventorySchema.parse(
    buildInventorySnapshot(result.inventory.quantity, result.inventory.reserved),
  );
}
