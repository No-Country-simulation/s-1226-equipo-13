import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { decideBrandAccess } from "@/modules/brands";

const OWN_BRAND = "cm0brand0000000000000000a";
const OTHER_BRAND = "cm0brand0000000000000000b";

describe("decideBrandAccess", () => {
  it("forbids customers from brand-scoped routes", () => {
    const decision = decideBrandAccess({
      role: "CUSTOMER",
      memberBrandId: null,
      requestedBrandId: null,
      requireBrand: false,
    });

    assert.deepEqual(decision, { outcome: "forbidden" });
  });

  it("forbids a brand manager without brand membership", () => {
    const decision = decideBrandAccess({
      role: "BRAND_MANAGER",
      memberBrandId: null,
      requestedBrandId: null,
      requireBrand: false,
    });

    assert.deepEqual(decision, { outcome: "forbidden" });
  });

  it("scopes a brand manager to their own brand when no brand is requested", () => {
    const decision = decideBrandAccess({
      role: "BRAND_MANAGER",
      memberBrandId: OWN_BRAND,
      requestedBrandId: null,
      requireBrand: true,
    });

    assert.deepEqual(decision, {
      outcome: "scope",
      scope: { role: "BRAND_MANAGER", brandId: OWN_BRAND },
    });
  });

  it("allows a brand manager to select their own brand explicitly", () => {
    const decision = decideBrandAccess({
      role: "BRAND_MANAGER",
      memberBrandId: OWN_BRAND,
      requestedBrandId: OWN_BRAND,
      requireBrand: true,
    });

    assert.deepEqual(decision, {
      outcome: "scope",
      scope: { role: "BRAND_MANAGER", brandId: OWN_BRAND },
    });
  });

  it("forbids a brand manager from selecting a foreign brand", () => {
    const decision = decideBrandAccess({
      role: "BRAND_MANAGER",
      memberBrandId: OWN_BRAND,
      requestedBrandId: OTHER_BRAND,
      requireBrand: false,
    });

    assert.deepEqual(decision, { outcome: "forbidden" });
  });

  it("lets an admin operate any selected brand", () => {
    const decision = decideBrandAccess({
      role: "ADMIN",
      memberBrandId: null,
      requestedBrandId: OTHER_BRAND,
      requireBrand: true,
    });

    assert.deepEqual(decision, {
      outcome: "scope",
      scope: { role: "ADMIN", brandId: OTHER_BRAND },
    });
  });

  it("lets an admin act across brands when the route does not require one", () => {
    const decision = decideBrandAccess({
      role: "ADMIN",
      memberBrandId: null,
      requestedBrandId: null,
      requireBrand: false,
    });

    assert.deepEqual(decision, { outcome: "scope", scope: { role: "ADMIN", brandId: null } });
  });

  it("requires an explicit brand selector for admins on brand collections", () => {
    const decision = decideBrandAccess({
      role: "ADMIN",
      memberBrandId: null,
      requestedBrandId: null,
      requireBrand: true,
    });

    assert.deepEqual(decision, { outcome: "brand-required" });
  });
});
