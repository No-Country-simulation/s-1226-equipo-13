import { z } from "zod";
import { MAX_QUANTITY } from "./inventory.schema";

/**
 * Brand-managed absolute stock level. `reserved` is owned by the reservation flow and is never
 * part of the brand payload.
 */
export const setBrandInventorySchema = z.object({
  quantity: z
    .number({ message: "Quantity must be a number." })
    .int("Quantity must be an integer.")
    .min(0, "Quantity cannot be negative.")
    .max(MAX_QUANTITY, `Quantity must be at most ${MAX_QUANTITY}.`),
});

export const brandInventorySchema = z.object({
  quantity: z.number().int().nonnegative(),
  reserved: z.number().int().nonnegative(),
  available: z.number().int().nonnegative(),
});

export type SetBrandInventoryInput = z.infer<typeof setBrandInventorySchema>;
export type BrandInventory = z.infer<typeof brandInventorySchema>;
