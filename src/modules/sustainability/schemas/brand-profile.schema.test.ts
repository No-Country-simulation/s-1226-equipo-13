import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ProfileSourceTypeForbiddenError,
  replaceBrandProfileSchema,
  resolveProfileSourceType,
} from "@/modules/sustainability";

describe("replaceBrandProfileSchema", () => {
  it("accepts an empty profile", () => {
    assert.deepEqual(replaceBrandProfileSchema.parse({}), {});
  });

  it("accepts nullable fields and the full declared profile", () => {
    const parsed = replaceBrandProfileSchema.parse({
      recycledMaterials: "75.50",
      originCountry: "AR",
      carbonFootprintKg: "1.235",
      waterUsageLiters: "120.25",
      energyUsageKwh: "0.50",
      packagingType: "carton reciclado",
      packagingWeightKg: "0.250",
      transportDistanceKm: "850.00",
      sourceType: "DECLARED",
      notes: "Datos relevados por la marca",
    });

    assert.equal(parsed.recycledMaterials, "75.50");
    assert.equal(parsed.sourceType, "DECLARED");
  });

  it("accepts accented origin country names", () => {
    const parsed = replaceBrandProfileSchema.parse({ originCountry: "Perú" });

    assert.equal(parsed.originCountry, "Perú");
  });

  it("rejects values outside the column precision", () => {
    const invalidProfiles = [
      { recycledMaterials: "100.01" },
      { recycledMaterials: "33.333" },
      { carbonFootprintKg: "1.2345" },
      { waterUsageLiters: "1.234" },
      { energyUsageKwh: "-1" },
      { packagingWeightKg: "1.2345" },
      { transportDistanceKm: "abc" },
      { originCountry: "A" },
      { sourceType: "VERIFIED" },
      { notes: "x".repeat(1001) },
    ];

    for (const profile of invalidProfiles) {
      assert.equal(
        replaceBrandProfileSchema.safeParse(profile).success,
        false,
        JSON.stringify(profile),
      );
    }
  });
});

describe("resolveProfileSourceType", () => {
  it("defaults an omitted source type to ESTIMATED", () => {
    assert.equal(resolveProfileSourceType("BRAND_MANAGER", undefined), "ESTIMATED");
  });

  it("lets a brand manager declare or estimate", () => {
    assert.equal(resolveProfileSourceType("BRAND_MANAGER", "DECLARED"), "DECLARED");
    assert.equal(resolveProfileSourceType("BRAND_MANAGER", "ESTIMATED"), "ESTIMATED");
  });

  it("forbids a brand manager from certifying a profile", () => {
    assert.throws(
      () => resolveProfileSourceType("BRAND_MANAGER", "CERTIFIED"),
      ProfileSourceTypeForbiddenError,
    );
  });

  it("lets an admin certify a profile", () => {
    assert.equal(resolveProfileSourceType("ADMIN", "CERTIFIED"), "CERTIFIED");
  });
});
