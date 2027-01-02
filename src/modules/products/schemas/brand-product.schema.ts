import { z } from "zod";
import { brandIdSchema } from "@/modules/brands";
import { MAX_PRODUCT_SLUG_LENGTH, slugifyProductName } from "../services/product-slug.service";

const cuidPattern = /^c[a-z0-9]{20,30}$/;
const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_NAME_LENGTH = 120;
const MAX_DESCRIPTION_LENGTH = 2000;
const MAX_IMAGE_URL_LENGTH = 500;
const MAX_PAGE = 10000;

export const productIdSchema = z.string().trim().regex(cuidPattern, "The product id is invalid.");

export const categoryIdSchema = z.string().trim().regex(cuidPattern, "The category id is invalid.");

export const productSlugInputSchema = z
  .string()
  .trim()
  .max(MAX_PRODUCT_SLUG_LENGTH, `Slug must be at most ${MAX_PRODUCT_SLUG_LENGTH} characters.`)
  .regex(validSlug, "Slug must be lowercase ASCII letters, digits and single hyphens.");

/** `Product.price` is `Decimal(10, 2)`: up to 8 integer digits and 2 decimals, greater than zero. */
const priceSchema = z
  .string()
  .trim()
  .regex(
    /^\d{1,8}(?:\.\d{1,2})?$/,
    "Price must be a non-negative number with up to two decimal places.",
  )
  .refine((value) => Number(value) > 0, "Price must be greater than zero.");

const currencySchema = z
  .string()
  .trim()
  .transform((value) => value.toUpperCase())
  .pipe(z.string().regex(/^[A-Z]{3}$/, "Currency must be a 3-letter ISO code."));

const nameSchema = z
  .string()
  .trim()
  .min(1, "Name is required.")
  .max(MAX_NAME_LENGTH, `Name must be at most ${MAX_NAME_LENGTH} characters.`);

const descriptionSchema = z
  .string()
  .trim()
  .max(MAX_DESCRIPTION_LENGTH, `Description must be at most ${MAX_DESCRIPTION_LENGTH} characters.`)
  .nullable();

const imageUrlSchema = z
  .url("Image URL must be a valid URL.")
  .max(MAX_IMAGE_URL_LENGTH, `Image URL must be at most ${MAX_IMAGE_URL_LENGTH} characters.`)
  .nullable();

/**
 * Brand product creation payload. `brandId` is never part of the payload: it always comes from
 * the resolved session scope, so a client cannot place a product in another brand.
 */
export const createBrandProductSchema = z
  .object({
    name: nameSchema,
    categoryId: categoryIdSchema,
    description: descriptionSchema.optional(),
    price: priceSchema,
    currency: currencySchema.default("ARS"),
    imageUrl: imageUrlSchema.optional(),
    isActive: z.boolean().optional(),
    slug: productSlugInputSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.slug === undefined && slugifyProductName(data.name) === "") {
      ctx.addIssue({
        code: "custom",
        path: ["name"],
        message: "Name must include at least one letter or digit to derive a slug.",
      });
    }
  });

export const updateBrandProductSchema = z
  .object({
    name: nameSchema.optional(),
    categoryId: categoryIdSchema.optional(),
    description: descriptionSchema.optional(),
    price: priceSchema.optional(),
    currency: currencySchema.optional(),
    imageUrl: imageUrlSchema.optional(),
    isActive: z.boolean().optional(),
    slug: productSlugInputSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.name !== undefined && slugifyProductName(data.name) === "") {
      ctx.addIssue({
        code: "custom",
        path: ["name"],
        message: "Name must include at least one letter or digit.",
      });
    }
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

const booleanQuerySchema = z.enum(["true", "false"]).transform((value) => value === "true");

export const brandProductListQuerySchema = z.object({
  page: z.preprocess(
    (value) => (value === undefined ? "1" : value),
    z
      .string()
      .regex(/^[1-9]\d*$/, "Page must be a positive integer.")
      .transform(Number)
      .pipe(z.number().int().max(MAX_PAGE, `The maximum page number is ${MAX_PAGE}.`)),
  ),
  isActive: booleanQuerySchema.optional(),
  brandId: brandIdSchema.optional(),
});

export type CreateBrandProductInput = z.infer<typeof createBrandProductSchema>;
export type UpdateBrandProductInput = z.infer<typeof updateBrandProductSchema>;
export type BrandProductListQuery = z.infer<typeof brandProductListQuerySchema>;
