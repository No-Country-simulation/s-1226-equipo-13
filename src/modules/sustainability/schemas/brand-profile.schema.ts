import { z } from "zod";
import { impactSourceTypeSchema } from "./impact.schema";

/**
 * Decimal columns keep their exact scale, so brand payloads are decimal strings validated against
 * the physical column precision and never floating point numbers.
 */
function decimalInputSchema(maxIntegerDigits: number, maxFractionDigits: number, label: string) {
  const pattern = new RegExp(`^\\d{1,${maxIntegerDigits}}(?:\\.\\d{1,${maxFractionDigits}})?$`);

  return z
    .string()
    .trim()
    .regex(
      pattern,
      `${label} must be a non-negative decimal with up to ${maxIntegerDigits} integer and ${maxFractionDigits} decimal places.`,
    );
}

const recycledMaterialsSchema = decimalInputSchema(3, 2, "Recycled materials")
  .refine((value) => Number(value) <= 100, "Recycled materials must be at most 100.")
  .nullable();

const originCountrySchema = z
  .string()
  .trim()
  .regex(/^[\p{L} .'-]{2,56}$/u, "Origin country must be 2 to 56 letters.")
  .nullable();

const packagingTypeSchema = z
  .string()
  .trim()
  .min(1, "Packaging type cannot be empty.")
  .max(60, "Packaging type must be at most 60 characters.")
  .nullable();

const notesSchema = z
  .string()
  .trim()
  .max(1000, "Notes must be at most 1000 characters.")
  .nullable();

/**
 * `PUT` semantics: the payload replaces the whole profile, so any omitted field is stored as
 * `null` and an omitted `sourceType` resets to `ESTIMATED`.
 */
export const replaceBrandProfileSchema = z.object({
  recycledMaterials: recycledMaterialsSchema.optional(),
  originCountry: originCountrySchema.optional(),
  carbonFootprintKg: decimalInputSchema(7, 3, "Carbon footprint").nullable().optional(),
  waterUsageLiters: decimalInputSchema(8, 2, "Water usage").nullable().optional(),
  energyUsageKwh: decimalInputSchema(8, 2, "Energy usage").nullable().optional(),
  packagingType: packagingTypeSchema.optional(),
  packagingWeightKg: decimalInputSchema(7, 3, "Packaging weight").nullable().optional(),
  transportDistanceKm: decimalInputSchema(8, 2, "Transport distance").nullable().optional(),
  sourceType: impactSourceTypeSchema.optional(),
  notes: notesSchema.optional(),
});

export const brandEnvironmentalProfileSchema = z.object({
  productId: z.string(),
  recycledMaterials: z.string().nullable(),
  originCountry: z.string().nullable(),
  carbonFootprintKg: z.string().nullable(),
  waterUsageLiters: z.string().nullable(),
  energyUsageKwh: z.string().nullable(),
  packagingType: z.string().nullable(),
  packagingWeightKg: z.string().nullable(),
  transportDistanceKm: z.string().nullable(),
  sourceType: impactSourceTypeSchema,
  notes: z.string().nullable(),
  updatedAt: z.string(),
});

export type ReplaceBrandProfileInput = z.infer<typeof replaceBrandProfileSchema>;
export type BrandEnvironmentalProfile = z.infer<typeof brandEnvironmentalProfileSchema>;
