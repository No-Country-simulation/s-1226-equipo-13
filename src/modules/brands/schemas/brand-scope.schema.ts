import { z } from "zod";

/** `Brand.id` is a Prisma cuid. */
export const brandIdSchema = z
  .string()
  .trim()
  .regex(/^c[a-z0-9]{20,30}$/, "The brand id is invalid.");

/**
 * Resolved brand isolation scope for a request. `brandId: null` only exists for an `ADMIN`
 * acting across brands on item routes; collections always require an explicit brand.
 */
export type BrandScope =
  { role: "BRAND_MANAGER"; brandId: string } | { role: "ADMIN"; brandId: string | null };

export const brandContextBrandSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  isActive: z.boolean(),
});

export type BrandContextBrand = z.infer<typeof brandContextBrandSchema>;

export const brandContextSchema = z.object({
  role: z.enum(["BRAND_MANAGER", "ADMIN"]),
  brand: brandContextBrandSchema,
});

export type BrandContext = z.infer<typeof brandContextSchema>;
