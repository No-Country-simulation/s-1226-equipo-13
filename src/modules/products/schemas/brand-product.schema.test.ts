import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  brandProductListQuerySchema,
  createBrandProductSchema,
  productIdSchema,
  updateBrandProductSchema,
} from "@/modules/products";

const CATEGORY_ID = "cm0category00000000000000a";
const VALID_PRODUCT_ID = "cm0product000000000000000a";

describe("createBrandProductSchema", () => {
  it("accepts a minimal product and defaults the currency", () => {
    const parsed = createBrandProductSchema.parse({
      name: "Campera de Denim Reciclado",
      categoryId: CATEGORY_ID,
      price: "18999.50",
    });

    assert.equal(parsed.currency, "ARS");
    assert.equal(parsed.price, "18999.50");
  });

  it("normalizes the currency to uppercase", () => {
    const parsed = createBrandProductSchema.parse({
      name: "Campera",
      categoryId: CATEGORY_ID,
      price: "10",
      currency: "usd",
    });

    assert.equal(parsed.currency, "USD");
  });

  it("rejects prices that are zero, non numeric or have too many decimals", () => {
    for (const price of ["0", "0.00", "abc", "1.234", "-5"]) {
      const result = createBrandProductSchema.safeParse({
        name: "Campera",
        categoryId: CATEGORY_ID,
        price,
      });

      assert.equal(result.success, false, `price ${price} should be rejected`);
    }
  });

  it("rejects a non ASCII slug", () => {
    const result = createBrandProductSchema.safeParse({
      name: "Gorra",
      categoryId: CATEGORY_ID,
      price: "10",
      slug: "gorra-cañamo",
    });

    assert.equal(result.success, false);
  });

  it("drops a client supplied brandId from the payload", () => {
    const parsed = createBrandProductSchema.parse({
      name: "Gorra",
      categoryId: CATEGORY_ID,
      price: "10",
      brandId: "cm0brand0000000000000000a",
    });

    assert.equal("brandId" in parsed, false);
  });
});

describe("updateBrandProductSchema", () => {
  it("rejects an empty update", () => {
    assert.equal(updateBrandProductSchema.safeParse({}).success, false);
  });

  it("accepts a partial update that clears nullable fields", () => {
    const parsed = updateBrandProductSchema.parse({ description: null, isActive: false });

    assert.equal(parsed.description, null);
    assert.equal(parsed.isActive, false);
  });

  it("accepts a trimmed empty description", () => {
    const parsed = createBrandProductSchema.parse({
      name: "Gorra",
      categoryId: CATEGORY_ID,
      price: "10",
      description: "   ",
    });

    assert.equal(parsed.description, "");
  });

  it("drops a client supplied brandId from the update", () => {
    const parsed = updateBrandProductSchema.parse({
      name: "Gorra",
      brandId: "cm0brand0000000000000000a",
    });

    assert.equal("brandId" in parsed, false);
  });
});

describe("brandProductListQuerySchema", () => {
  it("defaults to page 1 without filters", () => {
    const parsed = brandProductListQuerySchema.parse({});

    assert.equal(parsed.page, 1);
    assert.equal(parsed.isActive, undefined);
    assert.equal(parsed.brandId, undefined);
  });

  it("parses page, isActive and brandId", () => {
    const parsed = brandProductListQuerySchema.parse({
      page: "2",
      isActive: "false",
      brandId: "cm0brand0000000000000000a",
    });

    assert.equal(parsed.page, 2);
    assert.equal(parsed.isActive, false);
    assert.equal(parsed.brandId, "cm0brand0000000000000000a");
  });

  it("rejects an invalid page or isActive value", () => {
    assert.equal(brandProductListQuerySchema.safeParse({ page: "0" }).success, false);
    assert.equal(brandProductListQuerySchema.safeParse({ isActive: "maybe" }).success, false);
  });
});

describe("productIdSchema", () => {
  it("accepts a valid cuid and rejects anything else", () => {
    assert.equal(productIdSchema.parse(VALID_PRODUCT_ID), VALID_PRODUCT_ID);
    assert.equal(productIdSchema.safeParse("not-a-cuid").success, false);
  });
});
