import type { AuthUser } from "@/modules/auth";
import type { BrandScope } from "../schemas/brand-scope.schema";

export type BrandAccessDecision =
  | { outcome: "scope"; scope: BrandScope }
  | { outcome: "forbidden" }
  | { outcome: "brand-required" };

export type BrandAccessInput = {
  role: AuthUser["role"];
  /** Brand the user belongs to through `BrandMember`; only meaningful for `BRAND_MANAGER`. */
  memberBrandId: string | null;
  /** Brand selector sent by the client; never trusted on its own. */
  requestedBrandId: string | null;
  /** Collection routes need a concrete brand; item routes accept an unscoped admin lookup. */
  requireBrand: boolean;
};

/**
 * Pure brand isolation decision. The brand scope of a `BRAND_MANAGER` always comes from their
 * membership; selecting another brand is a cross-brand attempt and is forbidden. `ADMIN` may
 * operate any brand but collections still need an explicit brand selector.
 */
export function decideBrandAccess(input: BrandAccessInput): BrandAccessDecision {
  if (input.role === "ADMIN") {
    if (input.requestedBrandId !== null) {
      return { outcome: "scope", scope: { role: "ADMIN", brandId: input.requestedBrandId } };
    }

    return input.requireBrand
      ? { outcome: "brand-required" }
      : { outcome: "scope", scope: { role: "ADMIN", brandId: null } };
  }

  if (input.role === "BRAND_MANAGER") {
    if (input.memberBrandId === null) {
      return { outcome: "forbidden" };
    }

    if (input.requestedBrandId !== null && input.requestedBrandId !== input.memberBrandId) {
      return { outcome: "forbidden" };
    }

    return { outcome: "scope", scope: { role: "BRAND_MANAGER", brandId: input.memberBrandId } };
  }

  return { outcome: "forbidden" };
}
