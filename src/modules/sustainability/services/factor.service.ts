import type { AuthUser } from "@/modules/auth";
import {
  createFactorRecord,
  type EnvironmentalFactorRecord,
  findDuplicateFactor,
  findFactorById,
  findFactors,
  updateFactorRecord,
} from "../repositories/environmental-factor.repository";
import {
  type CreateFactorInput,
  type EnvironmentalFactor,
  environmentalFactorSchema,
  type FactorFilters,
  type UpdateFactorInput,
} from "../schemas/factor.schema";

export class FactorForbiddenError extends Error {
  constructor() {
    super("Only administrators can manage environmental factors.");
    this.name = "FactorForbiddenError";
  }
}

export class FactorNotFoundError extends Error {
  constructor(id: string) {
    super(`Environmental factor "${id}" was not found.`);
    this.name = "FactorNotFoundError";
  }
}

export class FactorConflictError extends Error {
  constructor() {
    super("An environmental factor with the same type, region and name already exists.");
    this.name = "FactorConflictError";
  }
}

export function requireFactorAdmin(user: AuthUser): void {
  if (user.role !== "ADMIN") {
    throw new FactorForbiddenError();
  }
}

function serializeFactor(factor: EnvironmentalFactorRecord): EnvironmentalFactor {
  return environmentalFactorSchema.parse({
    id: factor.id,
    name: factor.name,
    type: factor.type,
    unit: factor.unit,
    value: factor.value.toFixed(6),
    sourceType: factor.sourceType,
    region: factor.region,
    isActive: factor.isActive,
    createdAt: factor.createdAt.toISOString(),
    updatedAt: factor.updatedAt.toISOString(),
  });
}

async function assertUniqueIdentity(lookup: {
  name: string;
  type: EnvironmentalFactorRecord["type"];
  region: string | null;
  excludeId?: string;
}): Promise<void> {
  const duplicate = await findDuplicateFactor(lookup);
  if (duplicate) {
    throw new FactorConflictError();
  }
}

export async function listFactors(
  filters: FactorFilters,
  user: AuthUser,
): Promise<EnvironmentalFactor[]> {
  requireFactorAdmin(user);
  const factors = await findFactors(filters);
  return factors.map(serializeFactor);
}

export async function getFactor(id: string, user: AuthUser): Promise<EnvironmentalFactor> {
  requireFactorAdmin(user);
  const factor = await findFactorById(id);

  if (!factor) {
    throw new FactorNotFoundError(id);
  }

  return serializeFactor(factor);
}

export async function createFactor(
  input: CreateFactorInput,
  user: AuthUser,
): Promise<EnvironmentalFactor> {
  requireFactorAdmin(user);

  const region = input.region ?? null;
  await assertUniqueIdentity({ name: input.name, type: input.type, region });

  const created = await createFactorRecord({
    name: input.name,
    type: input.type,
    unit: input.unit,
    value: input.value,
    sourceType: input.sourceType,
    region,
    isActive: input.isActive ?? true,
  });

  return serializeFactor(created);
}

/**
 * Partial update. The factor is never physically deleted: deactivation is `isActive: false`
 * so historical calculations remain traceable. Persisted `impact_calculations` are snapshots
 * and are not recalculated automatically.
 */
export async function updateFactor(
  id: string,
  input: UpdateFactorInput,
  user: AuthUser,
): Promise<EnvironmentalFactor> {
  requireFactorAdmin(user);

  const existing = await findFactorById(id);
  if (!existing) {
    throw new FactorNotFoundError(id);
  }

  const nextIdentity = {
    name: input.name ?? existing.name,
    type: input.type ?? existing.type,
    region: input.region !== undefined ? input.region : existing.region,
  };

  if (
    nextIdentity.name.toLowerCase() !== existing.name.toLowerCase() ||
    nextIdentity.type !== existing.type ||
    (nextIdentity.region?.toUpperCase() ?? null) !== (existing.region?.toUpperCase() ?? null)
  ) {
    await assertUniqueIdentity({ ...nextIdentity, excludeId: id });
  }

  const update: UpdateFactorInput = {};
  if (input.name !== undefined) update.name = input.name;
  if (input.type !== undefined) update.type = input.type;
  if (input.unit !== undefined) update.unit = input.unit;
  if (input.value !== undefined) update.value = input.value;
  if (input.sourceType !== undefined) update.sourceType = input.sourceType;
  if (input.region !== undefined) update.region = input.region;
  if (input.isActive !== undefined) update.isActive = input.isActive;

  const updated = await updateFactorRecord(id, update);
  return serializeFactor(updated);
}
