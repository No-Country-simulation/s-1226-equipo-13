import type { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/prisma";

const profileSelect = {
  productId: true,
  recycledMaterials: true,
  originCountry: true,
  carbonFootprintKg: true,
  waterUsageLiters: true,
  energyUsageKwh: true,
  packagingType: true,
  packagingWeightKg: true,
  transportDistanceKm: true,
  sourceType: true,
  notes: true,
  updatedAt: true,
} satisfies Prisma.EnvironmentalProfileSelect;

export type EnvironmentalProfileRecord = Prisma.EnvironmentalProfileGetPayload<{
  select: typeof profileSelect;
}>;

export type EnvironmentalProfileWriteInput = {
  recycledMaterials: string | null;
  originCountry: string | null;
  carbonFootprintKg: string | null;
  waterUsageLiters: string | null;
  energyUsageKwh: string | null;
  packagingType: string | null;
  packagingWeightKg: string | null;
  transportDistanceKm: string | null;
  sourceType: EnvironmentalProfileRecord["sourceType"];
  notes: string | null;
};

export async function findEnvironmentalProfileByProduct(productId: string) {
  return getPrisma().environmentalProfile.findUnique({
    where: { productId },
    select: profileSelect,
  });
}

export async function upsertEnvironmentalProfile(
  productId: string,
  input: EnvironmentalProfileWriteInput,
) {
  return getPrisma().environmentalProfile.upsert({
    where: { productId },
    create: { productId, ...input },
    update: input,
    select: profileSelect,
  });
}
