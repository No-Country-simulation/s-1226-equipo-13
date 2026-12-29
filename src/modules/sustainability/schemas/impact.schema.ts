import { z } from "zod";

export const impactLevelSchema = z.enum(["LOW", "MEDIUM", "HIGH"]);

export const impactFactorTypeSchema = z.enum(["PRODUCTION", "TRANSPORT", "PACKAGING"]);

export const impactSourceTypeSchema = z.enum(["DECLARED", "CERTIFIED", "ESTIMATED"]);

export const impactFactorRefSchema = z.object({
  id: z.string(),
  name: z.string(),
  unit: z.string(),
  sourceType: impactSourceTypeSchema,
});

export const impactBreakdownSchema = z.object({
  productionCo2eKg: z.string(),
  transportCo2eKg: z.string(),
  packagingCo2eKg: z.string(),
  totalCo2eKg: z.string(),
  level: impactLevelSchema,
  formulaVersion: z.literal("v1"),
  factors: z.object({
    production: impactFactorRefSchema,
    transport: impactFactorRefSchema,
    packaging: impactFactorRefSchema,
  }),
});

export const productImpactSchema = impactBreakdownSchema.extend({
  productId: z.string(),
  productSlug: z.string(),
});

export const impactCalculationResultSchema = productImpactSchema.extend({
  id: z.string(),
  calculatedAt: z.string(),
});

export type ImpactLevel = z.infer<typeof impactLevelSchema>;
export type ImpactFactorType = z.infer<typeof impactFactorTypeSchema>;
export type ImpactSourceType = z.infer<typeof impactSourceTypeSchema>;
export type ImpactFactorRef = z.infer<typeof impactFactorRefSchema>;
export type ImpactBreakdown = z.infer<typeof impactBreakdownSchema>;
export type ProductImpact = z.infer<typeof productImpactSchema>;
export type ImpactCalculationResult = z.infer<typeof impactCalculationResultSchema>;

/** Active factor loaded from the database, with its numeric value serialized as a decimal string. */
export type ImpactFactorInput = {
  id: string;
  name: string;
  type: ImpactFactorType;
  unit: string;
  value: string;
  region: string | null;
  sourceType: ImpactSourceType;
};

/** Raw profile fields required by the engine. Missing values are rejected, never defaulted. */
export type ImpactProfileInput = {
  energyUsageKwh: string | null;
  transportDistanceKm: string | null;
  packagingWeightKg: string | null;
  originCountry: string | null;
  packagingType: string | null;
};

/** Profile fields after validation: all numeric inputs and the packaging type are present. */
export type ImpactInputs = {
  energyUsageKwh: string;
  transportDistanceKm: string;
  packagingWeightKg: string;
  originCountry: string | null;
  packagingType: string;
};
