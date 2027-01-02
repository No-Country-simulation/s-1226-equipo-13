import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mapBrandRouteError } from "@/app/api/brand/brand-route-errors";
import {
  BrandAccessForbiddenError,
  BrandNotFoundError,
  BrandSelectionRequiredError,
} from "@/modules/brands";
import { BrandInventoryConflictError } from "@/modules/inventory";
import {
  BrandProductCategoryNotFoundError,
  BrandProductNotFoundError,
  BrandProductSlugConflictError,
} from "@/modules/products";
import {
  BrandProfileNotFoundError,
  ProfileSourceTypeForbiddenError,
} from "@/modules/sustainability";

async function expectMapped(
  error: unknown,
  expectedStatus: number,
  expectedError: string,
): Promise<void> {
  const response = mapBrandRouteError(error);
  assert.ok(response, `expected a mapped response for ${String(error)}`);
  assert.equal(response.status, expectedStatus);
  const body = await response.json();
  assert.equal(body.error, expectedError);
}

describe("mapBrandRouteError", () => {
  it("maps brand scope errors to 400, 403 and 404", async () => {
    await expectMapped(
      new BrandSelectionRequiredError(),
      400,
      "The brandId query parameter is required.",
    );
    await expectMapped(new BrandAccessForbiddenError(), 403, "Insufficient permissions.");
    await expectMapped(
      new BrandNotFoundError("cm0brand0000000000000000a"),
      404,
      "Brand not found.",
    );
  });

  it("maps brand product errors to 400, 404 and 409", async () => {
    await expectMapped(
      new BrandProductNotFoundError("cm0product000000000000000a"),
      404,
      "Product not found.",
    );
    await expectMapped(
      new BrandProductCategoryNotFoundError("cm0category00000000000000a"),
      400,
      "Category not found.",
    );
    await expectMapped(
      new BrandProductSlugConflictError("gorra"),
      409,
      "A product with this slug already exists.",
    );
  });

  it("maps stock and profile errors", async () => {
    await expectMapped(
      new BrandInventoryConflictError(),
      409,
      "Quantity cannot be lower than the reserved stock.",
    );
    await expectMapped(
      new BrandProfileNotFoundError("cm0product000000000000000a"),
      404,
      "Environmental profile not found.",
    );
    await expectMapped(
      new ProfileSourceTypeForbiddenError(),
      403,
      "Only administrators can set a certified environmental profile.",
    );
  });

  it("returns null for unexpected errors", () => {
    assert.equal(mapBrandRouteError(new Error("boom")), null);
  });
});
