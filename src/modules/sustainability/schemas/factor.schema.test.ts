import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createFactorSchema,
  factorFiltersSchema,
  factorIdSchema,
  updateFactorSchema,
} from "./factor.schema";

const validPayload = {
  name: "Electricidad red AR",
  type: "PRODUCTION",
  unit: "kgCO2e/kWh",
  value: "0.350000",
  sourceType: "ESTIMATED",
  region: "AR",
};

describe("createFactorSchema", () => {
  it("accepts a valid factor and normalizes trimmed values and uppercase region", () => {
    const parsed = createFactorSchema.parse({
      ...validPayload,
      name: "  Electricidad red AR  ",
      unit: " kgCO2e/kWh ",
      region: " ar ",
      value: " 0.35 ",
    });

    assert.equal(parsed.name, "Electricidad red AR");
    assert.equal(parsed.unit, "kgCO2e/kWh");
    assert.equal(parsed.region, "AR");
    assert.equal(parsed.value, "0.35");
  });

  it("allows omitting region and isActive", () => {
    const { region: _region, ...withoutRegion } = validPayload;
    const parsed = createFactorSchema.parse(withoutRegion);

    assert.equal(parsed.region, undefined);
    assert.equal(parsed.isActive, undefined);
  });

  it("accepts boundary decimal values allowed by Decimal(12, 6)", () => {
    for (const value of ["0.000001", "999999.999999", "1", "1.50"]) {
      assert.equal(createFactorSchema.parse({ ...validPayload, value }).value, value);
    }
  });

  it("rejects zero, negative, over-precision and non-decimal values", () => {
    for (const value of [
      "0",
      "0.000000",
      "000.0",
      "-1",
      "1.1234567",
      "1000000",
      "1e3",
      ".5",
      "abc",
      "",
      1,
    ]) {
      const result = createFactorSchema.safeParse({ ...validPayload, value });
      assert.equal(result.success, false, `expected "${String(value)}" to be rejected`);
    }
  });

  it("rejects blank or oversized name and unit, and invalid enum values", () => {
    assert.equal(createFactorSchema.safeParse({ ...validPayload, name: "   " }).success, false);
    assert.equal(
      createFactorSchema.safeParse({ ...validPayload, name: "a".repeat(121) }).success,
      false,
    );
    assert.equal(createFactorSchema.safeParse({ ...validPayload, unit: "" }).success, false);
    assert.equal(
      createFactorSchema.safeParse({ ...validPayload, unit: "u".repeat(31) }).success,
      false,
    );
    assert.equal(createFactorSchema.safeParse({ ...validPayload, type: "ENERGY" }).success, false);
    assert.equal(
      createFactorSchema.safeParse({ ...validPayload, sourceType: "GUESSED" }).success,
      false,
    );
    assert.equal(
      createFactorSchema.safeParse({ ...validPayload, region: "LATAM2" }).success,
      false,
    );
    assert.equal(createFactorSchema.safeParse({ ...validPayload, region: "A" }).success, false);
  });
});

describe("updateFactorSchema", () => {
  it("accepts a partial update including only isActive false", () => {
    assert.deepEqual(updateFactorSchema.parse({ isActive: false }), { isActive: false });
  });

  it("accepts clearing region with null", () => {
    assert.deepEqual(updateFactorSchema.parse({ region: null }), { region: null });
  });

  it("rejects an empty payload and invalid partial values", () => {
    assert.equal(updateFactorSchema.safeParse({}).success, false);
    assert.equal(updateFactorSchema.safeParse({ value: "0" }).success, false);
    assert.equal(updateFactorSchema.safeParse({ isActive: "false" }).success, false);
  });
});

describe("factorFiltersSchema", () => {
  it("coerces isActive and normalizes region", () => {
    assert.deepEqual(
      factorFiltersSchema.parse({ type: "TRANSPORT", isActive: "true", region: " latam " }),
      { type: "TRANSPORT", isActive: true, region: "LATAM" },
    );
    assert.deepEqual(factorFiltersSchema.parse({ isActive: "false" }), { isActive: false });
  });

  it("accepts empty filters and rejects invalid query values", () => {
    assert.deepEqual(factorFiltersSchema.parse({}), {});
    assert.equal(factorFiltersSchema.safeParse({ isActive: "yes" }).success, false);
    assert.equal(factorFiltersSchema.safeParse({ type: "OTHER" }).success, false);
    assert.equal(factorFiltersSchema.safeParse({ region: "1" }).success, false);
  });
});

describe("factorIdSchema", () => {
  it("accepts a cuid-like id and rejects malformed ids", () => {
    assert.equal(factorIdSchema.safeParse("c1234567890abcdefghijklmno").success, true);
    assert.equal(factorIdSchema.safeParse("c123").success, false);
    assert.equal(factorIdSchema.safeParse("C1234567890abcdefghijklmno").success, false);
    assert.equal(factorIdSchema.safeParse("not-a-cuid").success, false);
  });
});
