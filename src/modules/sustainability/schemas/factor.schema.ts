import { z } from "zod";
import { impactFactorTypeSchema, impactSourceTypeSchema } from "./impact.schema";

const MAX_NAME_LENGTH = 120;
const MAX_UNIT_LENGTH = 30;

/** Precision of `EnvironmentalFactor.value` is `Decimal(12, 6)`: 6 integer and 6 fraction digits. */
const factorValueSchema = z
  .string()
  .trim()
  .regex(
    /^\d{1,6}(?:\.\d{1,6})?$/,
    "Value must be a non-negative decimal with up to 6 integer and 6 decimal places.",
  )
  .refine((value) => !/^0+(?:\.0+)?$/.test(value), "Value must be greater than zero.");

const factorNameSchema = z
  .string()
  .trim()
  .min(1, "Name is required.")
  .max(MAX_NAME_LENGTH, `Name must be at most ${MAX_NAME_LENGTH} characters.`);

const factorUnitSchema = z
  .string()
  .trim()
  .min(1, "Unit is required.")
  .max(MAX_UNIT_LENGTH, `Unit must be at most ${MAX_UNIT_LENGTH} characters.`);

const factorRegionSchema = z
  .string()
  .trim()
  .transform((value) => value.toUpperCase())
  .pipe(
    z
      .string()
      .regex(/^[A-Z]{2,10}$/, "Region must be 2 to 10 letters, for example AR, LATAM or GLOBAL."),
  );

export const factorIdSchema = z
  .string()
  .trim()
  .regex(/^c[a-z0-9]{20,30}$/, "The factor id is invalid.");

export const createFactorSchema = z.object({
  name: factorNameSchema,
  type: impactFactorTypeSchema,
  unit: factorUnitSchema,
  value: factorValueSchema,
  sourceType: impactSourceTypeSchema,
  region: factorRegionSchema.nullable().optional(),
  isActive: z.boolean().optional(),
});

export const updateFactorSchema = z
  .object({
    name: factorNameSchema.optional(),
    type: impactFactorTypeSchema.optional(),
    unit: factorUnitSchema.optional(),
    value: factorValueSchema.optional(),
    sourceType: impactSourceTypeSchema.optional(),
    region: factorRegionSchema.nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

const booleanFilterSchema = z.enum(["true", "false"]).transform((value) => value === "true");

export const factorFiltersSchema = z.object({
  type: impactFactorTypeSchema.optional(),
  isActive: booleanFilterSchema.optional(),
  region: factorRegionSchema.optional(),
});

export const environmentalFactorSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: impactFactorTypeSchema,
  unit: z.string(),
  value: z.string(),
  sourceType: impactSourceTypeSchema,
  region: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type CreateFactorInput = z.infer<typeof createFactorSchema>;
export type UpdateFactorInput = z.infer<typeof updateFactorSchema>;
export type FactorFilters = z.infer<typeof factorFiltersSchema>;
export type EnvironmentalFactor = z.infer<typeof environmentalFactorSchema>;
