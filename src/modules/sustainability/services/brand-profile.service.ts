import type { AuthUser } from "@/modules/auth";
import { resolveBrandScope } from "@/modules/brands";
import { BrandProductNotFoundError, findScopedProduct } from "@/modules/products";
import {
  type EnvironmentalProfileRecord,
  findEnvironmentalProfileByProduct,
  upsertEnvironmentalProfile,
} from "../repositories/environmental-profile.repository";
import {
  type BrandEnvironmentalProfile,
  brandEnvironmentalProfileSchema,
  type ReplaceBrandProfileInput,
} from "../schemas/brand-profile.schema";
import type { ImpactSourceType } from "../schemas/impact.schema";

export class BrandProfileNotFoundError extends Error {
  constructor(productId: string) {
    super(`The product "${productId}" has no environmental profile.`);
    this.name = "BrandProfileNotFoundError";
  }
}

export class ProfileSourceTypeForbiddenError extends Error {
  constructor() {
    super("Only administrators can set a certified environmental profile.");
    this.name = "ProfileSourceTypeForbiddenError";
  }
}

type DecimalLike = { toFixed: (digits: number) => string } | null;

function fixed(value: DecimalLike, digits: number): string | null {
  return value === null ? null : value.toFixed(digits);
}

function serializeProfile(profile: EnvironmentalProfileRecord): BrandEnvironmentalProfile {
  return brandEnvironmentalProfileSchema.parse({
    productId: profile.productId,
    recycledMaterials: fixed(profile.recycledMaterials, 2),
    originCountry: profile.originCountry,
    carbonFootprintKg: fixed(profile.carbonFootprintKg, 3),
    waterUsageLiters: fixed(profile.waterUsageLiters, 2),
    energyUsageKwh: fixed(profile.energyUsageKwh, 2),
    packagingType: profile.packagingType,
    packagingWeightKg: fixed(profile.packagingWeightKg, 3),
    transportDistanceKm: fixed(profile.transportDistanceKm, 2),
    sourceType: profile.sourceType,
    notes: profile.notes,
    updatedAt: profile.updatedAt.toISOString(),
  });
}

/**
 * A brand may declare or estimate its own indicators; `CERTIFIED` means documentary backing and
 * stays reserved to administrators until brand certification approval exists.
 */
export function resolveProfileSourceType(
  role: AuthUser["role"],
  requestedSourceType: ImpactSourceType | undefined,
): ImpactSourceType {
  const sourceType = requestedSourceType ?? "ESTIMATED";

  if (sourceType === "CERTIFIED" && role !== "ADMIN") {
    throw new ProfileSourceTypeForbiddenError();
  }

  return sourceType;
}

async function assertScopedProduct(productId: string, brandId: string | null): Promise<void> {
  const scoped = await findScopedProduct(productId, brandId);
  if (!scoped) {
    throw new BrandProductNotFoundError(productId);
  }
}

export async function getBrandProductProfile(
  productId: string,
  user: AuthUser,
  requestedBrandId?: string | null,
): Promise<BrandEnvironmentalProfile> {
  const scope = await resolveBrandScope(user, { requestedBrandId });
  await assertScopedProduct(productId, scope.brandId);

  const profile = await findEnvironmentalProfileByProduct(productId);
  if (!profile) {
    throw new BrandProfileNotFoundError(productId);
  }

  return serializeProfile(profile);
}

export async function replaceBrandProductProfile(
  productId: string,
  input: ReplaceBrandProfileInput,
  user: AuthUser,
  requestedBrandId?: string | null,
): Promise<BrandEnvironmentalProfile> {
  const scope = await resolveBrandScope(user, { requestedBrandId });
  await assertScopedProduct(productId, scope.brandId);

  const sourceType = resolveProfileSourceType(user.role, input.sourceType);

  const saved = await upsertEnvironmentalProfile(productId, {
    recycledMaterials: input.recycledMaterials ?? null,
    originCountry: input.originCountry ?? null,
    carbonFootprintKg: input.carbonFootprintKg ?? null,
    waterUsageLiters: input.waterUsageLiters ?? null,
    energyUsageKwh: input.energyUsageKwh ?? null,
    packagingType: input.packagingType ?? null,
    packagingWeightKg: input.packagingWeightKg ?? null,
    transportDistanceKm: input.transportDistanceKm ?? null,
    sourceType,
    notes: input.notes ?? null,
  });

  return serializeProfile(saved);
}
