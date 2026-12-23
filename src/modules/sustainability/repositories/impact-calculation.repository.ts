import { getPrisma } from "@/lib/prisma";

export async function findProductImpactContext(slug: string) {
  return getPrisma().product.findFirst({
    where: { slug, isActive: true, brand: { isActive: true } },
    select: {
      id: true,
      slug: true,
      brandId: true,
      environmentalProfile: {
        select: {
          energyUsageKwh: true,
          transportDistanceKm: true,
          packagingWeightKg: true,
          originCountry: true,
          packagingType: true,
        },
      },
    },
  });
}

export async function findBrandMembership(brandId: string, userId: string) {
  return getPrisma().brandMember.findUnique({
    where: { brandId_userId: { brandId, userId } },
    select: { id: true },
  });
}

export type CreateImpactCalculationInput = {
  productId: string;
  productionCo2e: string;
  transportCo2e: string;
  packagingCo2e: string;
  totalCo2e: string;
  formulaVersion: string;
};

export async function createImpactCalculation(input: CreateImpactCalculationInput) {
  return getPrisma().impactCalculation.create({
    data: {
      productId: input.productId,
      productionCo2e: input.productionCo2e,
      transportCo2e: input.transportCo2e,
      packagingCo2e: input.packagingCo2e,
      totalCo2e: input.totalCo2e,
      formulaVersion: input.formulaVersion,
    },
    select: {
      id: true,
      calculatedAt: true,
    },
  });
}
