import { getPrisma } from "@/lib/prisma";
import type { ImpactFactorInput } from "../schemas/impact.schema";

export async function findActiveImpactFactors(): Promise<ImpactFactorInput[]> {
  const factors = await getPrisma().environmentalFactor.findMany({
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      type: true,
      unit: true,
      value: true,
      region: true,
      sourceType: true,
    },
    orderBy: [{ type: "asc" }, { name: "asc" }],
  });

  return factors.map((factor) => ({
    id: factor.id,
    name: factor.name,
    type: factor.type,
    unit: factor.unit,
    value: factor.value.toFixed(6),
    region: factor.region,
    sourceType: factor.sourceType,
  }));
}
