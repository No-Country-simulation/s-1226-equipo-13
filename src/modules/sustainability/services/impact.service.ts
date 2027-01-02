import type { AuthUser } from "@/modules/auth";
import { findBrandMembership } from "@/modules/brands";
import { findActiveImpactFactors } from "../repositories/environmental-factor.repository";
import {
  createImpactCalculation,
  findProductImpactContext,
} from "../repositories/impact-calculation.repository";
import {
  type ImpactBreakdown,
  type ImpactProfileInput,
  impactCalculationResultSchema,
  productImpactSchema,
} from "../schemas/impact.schema";
import {
  buildImpactInputs,
  calculateImpact,
  MissingImpactInputError,
} from "./impact-calculator.service";

export class ImpactProductNotFoundError extends Error {
  constructor(slug: string) {
    super(`Active product not found for slug "${slug}".`);
    this.name = "ImpactProductNotFoundError";
  }
}

export class ImpactForbiddenError extends Error {
  constructor() {
    super("The current user is not allowed to recalculate this product impact.");
    this.name = "ImpactForbiddenError";
  }
}

type ProductImpactContext = NonNullable<Awaited<ReturnType<typeof findProductImpactContext>>>;
type ProfileContext = NonNullable<ProductImpactContext["environmentalProfile"]>;

type DecimalLike = { toFixed: (digits: number) => string } | null;

function decimalToInput(value: DecimalLike): string | null {
  return value === null ? null : value.toFixed(6);
}

function toProfileInput(profile: ProfileContext): ImpactProfileInput {
  return {
    energyUsageKwh: decimalToInput(profile.energyUsageKwh),
    transportDistanceKm: decimalToInput(profile.transportDistanceKm),
    packagingWeightKg: decimalToInput(profile.packagingWeightKg),
    originCountry: profile.originCountry,
    packagingType: profile.packagingType,
  };
}

async function computeBreakdown(slug: string): Promise<{
  context: ProductImpactContext;
  breakdown: ImpactBreakdown;
}> {
  const context = await findProductImpactContext(slug);

  if (!context) {
    throw new ImpactProductNotFoundError(slug);
  }

  if (!context.environmentalProfile) {
    throw new MissingImpactInputError(["environmentalProfile"]);
  }

  const inputs = buildImpactInputs(toProfileInput(context.environmentalProfile));
  const factors = await findActiveImpactFactors();
  const breakdown = calculateImpact(inputs, factors);

  return { context, breakdown };
}

/** Deterministic read-only calculation; never persists, never mutates the catalog. */
export async function getProductImpact(slug: string) {
  const { context, breakdown } = await computeBreakdown(slug);

  return productImpactSchema.parse({
    productId: context.id,
    productSlug: context.slug,
    ...breakdown,
  });
}

/**
 * Recalculates the impact from the current profile and active factors, then appends a new
 * immutable `impact_calculations` row. Only ADMIN or a member of the owning brand may do it.
 */
export async function recalculateProductImpact(slug: string, user: AuthUser) {
  if (user.role !== "ADMIN" && user.role !== "BRAND_MANAGER") {
    throw new ImpactForbiddenError();
  }

  const { context, breakdown } = await computeBreakdown(slug);

  if (user.role === "BRAND_MANAGER") {
    const membership = await findBrandMembership(context.brandId, user.id);
    if (!membership) {
      throw new ImpactForbiddenError();
    }
  }

  const created = await createImpactCalculation({
    productId: context.id,
    productionCo2e: breakdown.productionCo2eKg,
    transportCo2e: breakdown.transportCo2eKg,
    packagingCo2e: breakdown.packagingCo2eKg,
    totalCo2e: breakdown.totalCo2eKg,
    formulaVersion: breakdown.formulaVersion,
  });

  return impactCalculationResultSchema.parse({
    id: created.id,
    productId: context.id,
    productSlug: context.slug,
    ...breakdown,
    calculatedAt: created.calculatedAt.toISOString(),
  });
}
