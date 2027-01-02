import { z } from "zod";

const MAX_ITEMS = 50;
const MAX_PRODUCT_ID_LENGTH = 64;
export const MAX_QUANTITY = 1_000_000;

export const reservationStatuses = ["ACTIVE", "CONFIRMED", "RELEASED", "EXPIRED"] as const;

export const reservationStatusSchema = z.enum(reservationStatuses);

export const inventoryItemSchema = z.object({
  productId: z
    .string()
    .trim()
    .min(1, "Product id is required.")
    .max(MAX_PRODUCT_ID_LENGTH, `Product id must be at most ${MAX_PRODUCT_ID_LENGTH} characters.`),
  quantity: z
    .number()
    .int("Quantity must be an integer.")
    .positive("Quantity must be greater than zero.")
    .max(MAX_QUANTITY, `Quantity must be at most ${MAX_QUANTITY}.`),
});

export const inventoryRequestSchema = z.object({
  items: z
    .array(inventoryItemSchema)
    .min(1, "At least one item is required.")
    .max(MAX_ITEMS, `At most ${MAX_ITEMS} items are allowed.`)
    .refine((items) => new Set(items.map((item) => item.productId)).size === items.length, {
      message: "Product ids must be unique.",
    }),
});

export const reservationIdSchema = z
  .string()
  .trim()
  .regex(/^c[a-z0-9]{20,30}$/, "The reservation id is invalid.");

export const stockAvailabilityItemSchema = z.object({
  productId: z.string(),
  requested: z.number().int().positive(),
  available: z.number().int().nonnegative(),
  sufficient: z.boolean(),
});

export const stockValidationResultSchema = z.object({
  available: z.boolean(),
  items: z.array(stockAvailabilityItemSchema),
});

export const reservationItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
});

export const reservationSchema = z.object({
  id: z.string(),
  userId: z.string(),
  status: reservationStatusSchema,
  expiresAt: z.string(),
  createdAt: z.string(),
  items: z.array(reservationItemSchema),
});

export type InventoryItemInput = z.infer<typeof inventoryItemSchema>;
export type InventoryRequest = z.infer<typeof inventoryRequestSchema>;
export type ReservationStatus = z.infer<typeof reservationStatusSchema>;
export type StockAvailabilityItem = z.infer<typeof stockAvailabilityItemSchema>;
export type StockValidationResult = z.infer<typeof stockValidationResultSchema>;
export type Reservation = z.infer<typeof reservationSchema>;
