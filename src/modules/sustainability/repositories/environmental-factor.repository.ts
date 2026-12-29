import type { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/prisma";
import type { FactorFilters } from "../schemas/factor.schema";
import type { ImpactFactorInput, ImpactFactorType } from "../schemas/impact.schema";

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

const factorSelect = {
  id: true,
  name: true,
  type: true,
  unit: true,
  value: true,
  sourceType: true,
  region: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.EnvironmentalFactorSelect;

export type EnvironmentalFactorRecord = Prisma.EnvironmentalFactorGetPayload<{
  select: typeof factorSelect;
}>;

export async function findFactors(filters: FactorFilters): Promise<EnvironmentalFactorRecord[]> {
  return getPrisma().environmentalFactor.findMany({
    where: {
      ...(filters.type ? { type: filters.type } : {}),
      ...(filters.isActive !== undefined ? { isActive: filters.isActive } : {}),
      ...(filters.region ? { region: { equals: filters.region, mode: "insensitive" } } : {}),
    },
    select: factorSelect,
    orderBy: [{ type: "asc" }, { name: "asc" }, { id: "asc" }],
  });
}

export async function findFactorById(id: string): Promise<EnvironmentalFactorRecord | null> {
  return getPrisma().environmentalFactor.findUnique({
    where: { id },
    select: factorSelect,
  });
}

export type FactorIdentityLookup = {
  name: string;
  type: ImpactFactorType;
  region: string | null;
  excludeId?: string;
};

export async function findDuplicateFactor(lookup: FactorIdentityLookup) {
  return getPrisma().environmentalFactor.findFirst({
    where: {
      type: lookup.type,
      ...(lookup.region === null
        ? { region: null }
        : { region: { equals: lookup.region, mode: "insensitive" } }),
      name: { equals: lookup.name, mode: "insensitive" },
      ...(lookup.excludeId ? { id: { not: lookup.excludeId } } : {}),
    },
    select: { id: true },
  });
}

export type CreateFactorRecordInput = {
  name: string;
  type: ImpactFactorType;
  unit: string;
  value: string;
  sourceType: EnvironmentalFactorRecord["sourceType"];
  region: string | null;
  isActive: boolean;
};

export async function createFactorRecord(
  input: CreateFactorRecordInput,
): Promise<EnvironmentalFactorRecord> {
  return getPrisma().environmentalFactor.create({
    data: input,
    select: factorSelect,
  });
}

export type UpdateFactorRecordInput = Partial<CreateFactorRecordInput>;

export async function updateFactorRecord(
  id: string,
  input: UpdateFactorRecordInput,
): Promise<EnvironmentalFactorRecord> {
  return getPrisma().environmentalFactor.update({
    where: { id },
    data: input,
    select: factorSelect,
  });
}
