import { z } from "zod";

const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const priceNumber = z
  .string()
  .regex(
    /^\d+(?:\.\d{1,2})?$/,
    "Price must be a non-negative number with up to two decimal places.",
  )
  .transform(Number);

export const catalogFiltersSchema = z
  .object({
    page: z.preprocess(
      (value) => (value === undefined ? "1" : value),
      z
        .string()
        .regex(/^[1-9]\d*$/, "Page must be a positive integer.")
        .transform(Number)
        .pipe(z.number().int().max(10000, "The maximum page number is 10000.")),
    ),
    perPage: z.preprocess(
      (value) => (value === undefined ? "8" : value),
      z
        .string()
        .regex(/^[1-9]\d*$/, "Per page must be a positive integer.")
        .transform(Number)
        .pipe(z.number().int().min(1).max(24, "The maximum per page is 24.")),
    ),
    q: z.string().trim().min(1).max(100).optional(),
    category: z.string().regex(validSlug, "Category must be a valid slug.").optional(),
    brand: z.string().regex(validSlug, "Brand must be a valid slug.").optional(),
    minPrice: priceNumber.optional(),
    maxPrice: priceNumber.optional(),
    sort: z.enum(["recent", "price_asc", "price_desc", "name_asc"]).default("recent"),
  })
  .refine(
    (filters) =>
      filters.minPrice === undefined ||
      filters.maxPrice === undefined ||
      filters.minPrice <= filters.maxPrice,
    {
      message: "Minimum price cannot be greater than maximum price.",
      path: ["minPrice"],
    },
  );

export const productSlugSchema = z.string().trim().regex(validSlug, "Invalid product slug.");

export type CatalogFilters = z.infer<typeof catalogFiltersSchema>;
