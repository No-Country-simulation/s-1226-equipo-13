import { z } from "zod";

const MAX_ITEMS = 50;
const MAX_PRODUCT_ID_LENGTH = 64;
const MAX_QUANTITY = 1_000_000;

export const cartProductIdSchema = z
  .string()
  .trim()
  .min(1, "Product id is required.")
  .max(MAX_PRODUCT_ID_LENGTH, `Product id must be at most ${MAX_PRODUCT_ID_LENGTH} characters.`);

export const cartQuantitySchema = z
  .number()
  .int("Quantity must be an integer.")
  .positive("Quantity must be greater than zero.")
  .max(MAX_QUANTITY, `Quantity must be at most ${MAX_QUANTITY}.`);

export const cartItemInputSchema = z.object({
  productId: cartProductIdSchema,
  quantity: cartQuantitySchema,
});

export const addCartItemSchema = z.object({
  productId: cartProductIdSchema,
  quantity: cartQuantitySchema.default(1),
});

export const updateCartItemSchema = z.object({
  quantity: cartQuantitySchema,
});

export const previewCartSchema = z.object({
  items: z
    .array(cartItemInputSchema)
    .max(MAX_ITEMS, `At most ${MAX_ITEMS} items are allowed.`)
    .refine((items) => new Set(items.map((item) => item.productId)).size === items.length, {
      message: "Product ids must be unique.",
    }),
});

export const syncCartSchema = z.object({
  operationId: z.uuid("Operation id must be a UUID."),
  items: z
    .array(cartItemInputSchema)
    .max(MAX_ITEMS, `At most ${MAX_ITEMS} items are allowed.`)
    .refine((items) => new Set(items.map((item) => item.productId)).size === items.length, {
      message: "Product ids must be unique.",
    }),
});

export const cartItemResponseSchema = z.object({
  productId: z.string(),
  name: z.string(),
  slug: z.string(),
  brandName: z.string(),
  imageUrl: z.string().nullable(),
  unitPrice: z.string(),
  currency: z.string(),
  quantity: z.number().int().positive(),
  lineSubtotal: z.string(),
  availableStock: z.number().int().nonnegative(),
  sellable: z.boolean(),
  co2ePerUnitKg: z.string().nullable(),
  lineCo2eKg: z.string().nullable(),
});

export const cartResponseSchema = z.object({
  items: z.array(cartItemResponseSchema),
  totalItems: z.number().int().nonnegative(),
  totalSubtotal: z.string(),
  currency: z.string(),
  totalCo2eKg: z.string().nullable(),
});

export type CartItemInput = z.infer<typeof cartItemInputSchema>;
export type AddCartItemInput = z.infer<typeof addCartItemSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
export type PreviewCartInput = z.infer<typeof previewCartSchema>;
export type SyncCartInput = z.infer<typeof syncCartSchema>;
export type CartItemResponse = z.infer<typeof cartItemResponseSchema>;
export type CartResponse = z.infer<typeof cartResponseSchema>;

export const EMPTY_CART: CartResponse = {
  items: [],
  totalItems: 0,
  totalSubtotal: "0.00",
  currency: "ARS",
  totalCo2eKg: null,
};
