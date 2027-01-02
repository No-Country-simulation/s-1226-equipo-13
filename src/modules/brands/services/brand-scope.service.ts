import type { AuthUser } from "@/modules/auth";
import { findBrandById, findBrandMembershipByUser } from "../repositories/brand.repository";
import type { BrandContext, BrandScope } from "../schemas/brand-scope.schema";
import {
  BrandAccessForbiddenError,
  BrandNotFoundError,
  BrandSelectionRequiredError,
} from "./brand-scope.errors";
import { decideBrandAccess } from "./brand-scope.rules";

export type BrandScopeOptions = {
  /** Brand selector from the request (query param); validated against the session role. */
  requestedBrandId?: string | null;
  /** `true` for collection routes, which always need a concrete brand. */
  requireBrand?: boolean;
};

async function assertBrandExists(brandId: string): Promise<void> {
  const brand = await findBrandById(brandId);
  if (!brand) {
    throw new BrandNotFoundError(brandId);
  }
}

/**
 * Resolves the brand scope a request is allowed to operate on. The `BRAND_MANAGER` brand always
 * comes from the server-side `BrandMember` row, never from the client payload.
 */
export async function resolveBrandScope(
  user: AuthUser,
  options: BrandScopeOptions = {},
): Promise<BrandScope> {
  const membership =
    user.role === "BRAND_MANAGER" ? await findBrandMembershipByUser(user.id) : null;

  const decision = decideBrandAccess({
    role: user.role,
    memberBrandId: membership?.brandId ?? null,
    requestedBrandId: options.requestedBrandId ?? null,
    requireBrand: options.requireBrand ?? false,
  });

  if (decision.outcome === "forbidden") {
    throw new BrandAccessForbiddenError();
  }

  if (decision.outcome === "brand-required") {
    throw new BrandSelectionRequiredError();
  }

  if (decision.scope.role === "ADMIN" && decision.scope.brandId !== null) {
    await assertBrandExists(decision.scope.brandId);
  }

  return decision.scope;
}

/** Resolves the brand context returned by `GET /api/brand` for the current user. */
export async function resolveBrandContext(
  user: AuthUser,
  requestedBrandId?: string | null,
): Promise<BrandContext> {
  const scope = await resolveBrandScope(user, { requestedBrandId, requireBrand: true });

  if (scope.brandId === null) {
    throw new BrandSelectionRequiredError();
  }

  const brand = await findBrandById(scope.brandId);

  if (!brand) {
    throw new BrandNotFoundError(scope.brandId);
  }

  return { role: scope.role, brand };
}
