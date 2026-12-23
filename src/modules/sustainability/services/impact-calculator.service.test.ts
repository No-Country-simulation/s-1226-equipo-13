import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { ImpactFactorInput } from "../schemas/impact.schema";
import {
  buildImpactInputs,
  calculateImpact,
  MissingImpactFactorError,
  MissingImpactInputError,
} from "./impact-calculator.service";

const factors: ImpactFactorInput[] = [
  {
    id: "f-electricity",
    name: "Electricidad red AR",
    type: "PRODUCTION",
    unit: "kgCO2e/kWh",
    value: "0.350000",
    region: "AR",
    sourceType: "ESTIMATED",
  },
  {
    id: "f-truck",
    name: "Transporte camion liviano",
    type: "TRANSPORT",
    unit: "kgCO2e/km",
    value: "0.000900",
    region: "LATAM",
    sourceType: "ESTIMATED",
  },
  {
    id: "f-ship",
    name: "Transporte maritimo",
    type: "TRANSPORT",
    unit: "kgCO2e/km",
    value: "0.000015",
    region: "GLOBAL",
    sourceType: "ESTIMATED",
  },
  {
    id: "f-carton",
    name: "Carton reciclado",
    type: "PACKAGING",
    unit: "kgCO2e/kg",
    value: "0.900000",
    region: "GLOBAL",
    sourceType: "DECLARED",
  },
  {
    id: "f-glass",
    name: "Vidrio reciclable",
    type: "PACKAGING",
    unit: "kgCO2e/kg",
    value: "1.200000",
    region: "GLOBAL",
    sourceType: "DECLARED",
  },
  {
    id: "f-pet",
    name: "Plastico PET reciclado",
    type: "PACKAGING",
    unit: "kgCO2e/kg",
    value: "1.800000",
    region: "GLOBAL",
    sourceType: "ESTIMATED",
  },
  {
    id: "f-aluminium",
    name: "Aluminio reciclable",
    type: "PACKAGING",
    unit: "kgCO2e/kg",
    value: "1.500000",
    region: "GLOBAL",
    sourceType: "ESTIMATED",
  },
  {
    id: "f-cotton",
    name: "Algodon reutilizable",
    type: "PACKAGING",
    unit: "kgCO2e/kg",
    value: "2.500000",
    region: "GLOBAL",
    sourceType: "ESTIMATED",
  },
];

const baseInputs = {
  energyUsageKwh: "0.80",
  transportDistanceKm: "180.00",
  packagingWeightKg: "0.050",
  originCountry: "AR",
  packagingType: "Caja de cartón reciclado",
};

describe("calculateImpact", () => {
  it("computes production + transport + packaging exactly", () => {
    const result = calculateImpact(baseInputs, factors);

    // 0.80 kWh * 0.35 kgCO2e/kWh = 0.280
    assert.equal(result.productionCo2eKg, "0.280");
    // 180 km * 0.0009 kgCO2e/km = 0.162
    assert.equal(result.transportCo2eKg, "0.162");
    // 0.050 kg * 0.90 kgCO2e/kg = 0.045
    assert.equal(result.packagingCo2eKg, "0.045");
    assert.equal(result.totalCo2eKg, "0.487");
    assert.equal(result.level, "LOW");
    assert.equal(result.formulaVersion, "v1");
  });

  it("keeps total equal to the sum of persisted components", () => {
    const samples = [
      { ...baseInputs, packagingType: "Frasco de vidrio reutilizable", packagingWeightKg: "0.180" },
      { ...baseInputs, packagingType: "Botella PET 100% reciclado", packagingWeightKg: "0.030" },
      { ...baseInputs, packagingType: "Tubo de aluminio reciclable", packagingWeightKg: "0.040" },
      {
        ...baseInputs,
        packagingType: "Estuche de algodón reutilizable",
        packagingWeightKg: "0.090",
      },
    ];

    for (const sample of samples) {
      const result = calculateImpact(sample, factors);
      const sumMilli =
        Number(result.productionCo2eKg) * 1000 +
        Number(result.transportCo2eKg) * 1000 +
        Number(result.packagingCo2eKg) * 1000;
      assert.equal(Number(result.totalCo2eKg) * 1000, sumMilli);
    }
  });

  it("rounds micro results half-up to three decimals", () => {
    // 0.001 kWh * 0.5 kgCO2e/kWh = 0.0005 -> 0.001 with half-up
    const result = calculateImpact(
      {
        ...baseInputs,
        energyUsageKwh: "0.001",
        transportDistanceKm: "0",
        packagingWeightKg: "0",
        packagingType: "Caja de cartón reciclado",
      },
      [
        { ...factors[0], value: "0.500000" } as ImpactFactorInput,
        ...factors.filter((factor) => factor.type !== "PRODUCTION"),
      ],
    );

    assert.equal(result.productionCo2eKg, "0.001");
    assert.equal(result.totalCo2eKg, "0.001");
  });

  it("classifies levels at the exact thresholds", () => {
    const levelForTotal = (total: string) =>
      calculateImpact(
        {
          ...baseInputs,
          energyUsageKwh: "0.000001",
          transportDistanceKm: "0",
          packagingWeightKg: total,
          packagingType: "Carton reciclado",
        },
        [
          ...factors.map((factor) =>
            factor.id === "f-carton" ? { ...factor, value: "1.000000" } : factor,
          ),
        ],
      );

    // energy 0.000001 kWh * 0.35 rounds to 0.000, so total equals packaging weight * 1.0
    assert.equal(levelForTotal("0.500").totalCo2eKg, "0.500");
    assert.equal(levelForTotal("0.500").level, "LOW");
    assert.equal(levelForTotal("0.501").level, "MEDIUM");
    assert.equal(levelForTotal("2.000").level, "MEDIUM");
    assert.equal(levelForTotal("2.001").level, "HIGH");
  });

  it("falls back from origin country region to LATAM and then GLOBAL", () => {
    const withoutAr = factors.filter((factor) => factor.region !== "AR");
    const result = calculateImpact(baseInputs, [
      ...withoutAr,
      {
        id: "f-electricity-global",
        name: "Electricidad global",
        type: "PRODUCTION",
        unit: "kgCO2e/kWh",
        value: "1.000000",
        region: "GLOBAL",
        sourceType: "ESTIMATED",
      },
    ]);

    assert.equal(result.factors.transport.id, "f-truck");
    assert.equal(result.factors.production.id, "f-electricity-global");
  });

  it("prefers cardboard over plastic when both words appear in packaging type", () => {
    const result = calculateImpact(
      { ...baseInputs, packagingType: "Caja de cartón sin plástico" },
      factors,
    );

    assert.equal(result.factors.packaging.id, "f-carton");
  });

  it("is deterministic and reports the factors used for audit", () => {
    const first = calculateImpact(baseInputs, factors);
    const second = calculateImpact(baseInputs, factors);

    assert.deepEqual(first, second);
    assert.deepEqual(first.factors, {
      production: {
        id: "f-electricity",
        name: "Electricidad red AR",
        unit: "kgCO2e/kWh",
        sourceType: "ESTIMATED",
      },
      transport: {
        id: "f-truck",
        name: "Transporte camion liviano",
        unit: "kgCO2e/km",
        sourceType: "ESTIMATED",
      },
      packaging: {
        id: "f-carton",
        name: "Carton reciclado",
        unit: "kgCO2e/kg",
        sourceType: "DECLARED",
      },
    });
  });

  it("rejects an unknown packaging material instead of guessing", () => {
    assert.throws(
      () => calculateImpact({ ...baseInputs, packagingType: "Caja de madera" }, factors),
      (error: unknown) => {
        assert.ok(error instanceof MissingImpactFactorError);
        assert.equal(error.impactType, "PACKAGING");
        assert.equal(error.context, "Caja de madera");
        return true;
      },
    );
  });

  it("rejects missing factors for the required type", () => {
    const withoutTransport = factors.filter((factor) => factor.type !== "TRANSPORT");

    assert.throws(
      () => calculateImpact(baseInputs, withoutTransport),
      (error: unknown) => {
        assert.ok(error instanceof MissingImpactFactorError);
        assert.equal(error.impactType, "TRANSPORT");
        return true;
      },
    );
  });

  it("rejects negative or malformed numbers", () => {
    assert.throws(
      () => calculateImpact({ ...baseInputs, energyUsageKwh: "-1" }, factors),
      RangeError,
    );
    assert.throws(
      () => calculateImpact({ ...baseInputs, energyUsageKwh: "abc" }, factors),
      RangeError,
    );
  });
});

describe("buildImpactInputs", () => {
  it("accepts a complete profile", () => {
    const inputs = buildImpactInputs({
      energyUsageKwh: "0.80",
      transportDistanceKm: "180.00",
      packagingWeightKg: "0.050",
      originCountry: "AR",
      packagingType: "Caja de cartón reciclado",
    });

    assert.equal(inputs.energyUsageKwh, "0.80");
    assert.equal(inputs.packagingWeightKg, "0.050");
  });

  it("lists every missing required field", () => {
    assert.throws(
      () =>
        buildImpactInputs({
          energyUsageKwh: null,
          transportDistanceKm: "180.00",
          packagingWeightKg: null,
          originCountry: "AR",
          packagingType: null,
        }),
      (error: unknown) => {
        assert.ok(error instanceof MissingImpactInputError);
        assert.deepEqual(error.fields, ["energyUsageKwh", "packagingWeightKg", "packagingType"]);
        return true;
      },
    );
  });
});
