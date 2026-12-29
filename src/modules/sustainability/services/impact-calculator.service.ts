import type {
  ImpactBreakdown,
  ImpactFactorInput,
  ImpactFactorRef,
  ImpactFactorType,
  ImpactInputs,
  ImpactLevel,
  ImpactProfileInput,
} from "../schemas/impact.schema";

export const FORMULA_VERSION = "v1" as const;

/** Upper bounds (inclusive) for LOW and MEDIUM impact, expressed in kg CO2e per unit. */
export const LOW_IMPACT_MAX_KG = "0.500" as const;
export const MEDIUM_IMPACT_MAX_KG = "2.000" as const;

const LOW_MAX_MILLI = 500n;
const MEDIUM_MAX_MILLI = 2000n;

export class MissingImpactInputError extends Error {
  readonly fields: string[];

  constructor(fields: string[]) {
    super(`The environmental profile is missing required inputs: ${fields.join(", ")}.`);
    this.name = "MissingImpactInputError";
    this.fields = fields;
  }
}

export class MissingImpactFactorError extends Error {
  readonly impactType: ImpactFactorType;
  readonly context: string | null;

  constructor(impactType: ImpactFactorType, context: string | null) {
    super(
      context
        ? `No active ${impactType} factor matches "${context}".`
        : `No active ${impactType} factor is available.`,
    );
    this.name = "MissingImpactFactorError";
    this.impactType = impactType;
    this.context = context;
  }
}

// Fixed-point arithmetic: values are scaled to micro units (1e-6) and results rounded half-up to
// milli units (1e-3, the precision of the persisted Decimal(10, 3) columns). No floating point.
const MICRO_SCALE = 1_000_000n;
const MILLI_SCALE = 1_000n;
// micro * micro = 1e12 scale; converting to milli (1e3) divides by 1e9.
const PRODUCT_TO_MILLI_DIVISOR = 1_000_000_000n;
const HALF_PRODUCT_TO_MILLI = PRODUCT_TO_MILLI_DIVISOR / 2n;

const DECIMAL_PATTERN = /^(\d+)(?:\.(\d+))?$/;
const MICRO_FRACTION_DIGITS = 6;

function parseDecimalToMicro(raw: string): bigint {
  const match = DECIMAL_PATTERN.exec(raw.trim());

  if (!match) {
    throw new RangeError(`Expected a non-negative decimal number, received "${raw}".`);
  }

  const integerPart = match[1] ?? "0";
  const fractionPart = match[2] ?? "";
  const paddedFraction = fractionPart
    .padEnd(MICRO_FRACTION_DIGITS, "0")
    .slice(0, MICRO_FRACTION_DIGITS);

  let micro = BigInt(integerPart) * MICRO_SCALE + BigInt(paddedFraction);

  const nextDigit = fractionPart.charAt(MICRO_FRACTION_DIGITS);
  if (nextDigit >= "5") {
    micro += 1n;
  }

  return micro;
}

function multiplyToMilli(leftMicro: bigint, rightMicro: bigint): bigint {
  return (leftMicro * rightMicro + HALF_PRODUCT_TO_MILLI) / PRODUCT_TO_MILLI_DIVISOR;
}

function formatMilli(milli: bigint): string {
  const integerPart = milli / MILLI_SCALE;
  const fractionPart = milli % MILLI_SCALE;
  return `${integerPart}.${fractionPart.toString().padStart(3, "0")}`;
}

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

const REGION_FALLBACKS = ["LATAM", "GLOBAL"] as const;

function selectRegionFactor(
  factors: ImpactFactorInput[],
  type: ImpactFactorType,
  originCountry: string | null,
): ImpactFactorInput {
  const regions = [originCountry?.toUpperCase() ?? null, ...REGION_FALLBACKS].filter(
    (region): region is string => region !== null,
  );

  for (const region of regions) {
    const factor = factors.find(
      (candidate) => candidate.type === type && candidate.region?.toUpperCase() === region,
    );
    if (factor) return factor;
  }

  throw new MissingImpactFactorError(type, originCountry);
}

/**
 * Packaging type is free text in the profile, so the material is resolved by keyword and the
 * matched factor name. An unmatched material fails loudly instead of assuming a factor.
 */
const PACKAGING_MATERIALS = [
  { factorName: "Carton reciclado", keywords: ["carton", "papel", "kraft"] },
  { factorName: "Vidrio reciclable", keywords: ["vidrio"] },
  { factorName: "Plastico PET reciclado", keywords: ["pet", "plastico"] },
  { factorName: "Aluminio reciclable", keywords: ["aluminio"] },
  { factorName: "Algodon reutilizable", keywords: ["algodon", "tela"] },
] as const;

function selectPackagingFactor(
  factors: ImpactFactorInput[],
  packagingType: string,
): ImpactFactorInput {
  const normalizedType = normalizeText(packagingType);
  const material = PACKAGING_MATERIALS.find((candidate) =>
    candidate.keywords.some((keyword) => normalizedType.includes(keyword)),
  );

  if (!material) {
    throw new MissingImpactFactorError("PACKAGING", packagingType);
  }

  const normalizedFactorName = normalizeText(material.factorName);
  const factor = factors.find(
    (candidate) =>
      candidate.type === "PACKAGING" && normalizeText(candidate.name) === normalizedFactorName,
  );

  if (!factor) {
    throw new MissingImpactFactorError("PACKAGING", packagingType);
  }

  return factor;
}

function toFactorRef(factor: ImpactFactorInput): ImpactFactorRef {
  return {
    id: factor.id,
    name: factor.name,
    unit: factor.unit,
    sourceType: factor.sourceType,
  };
}

function classifyLevel(totalMilli: bigint): ImpactLevel {
  if (totalMilli <= LOW_MAX_MILLI) return "LOW";
  if (totalMilli <= MEDIUM_MAX_MILLI) return "MEDIUM";
  return "HIGH";
}

/** Validates that every numeric input and the packaging type exist; never fills missing values. */
export function buildImpactInputs(profile: ImpactProfileInput): ImpactInputs {
  const missingFields: string[] = [];

  if (profile.energyUsageKwh === null) missingFields.push("energyUsageKwh");
  if (profile.transportDistanceKm === null) missingFields.push("transportDistanceKm");
  if (profile.packagingWeightKg === null) missingFields.push("packagingWeightKg");
  if (profile.packagingType === null) missingFields.push("packagingType");

  if (
    missingFields.length > 0 ||
    profile.energyUsageKwh === null ||
    profile.transportDistanceKm === null ||
    profile.packagingWeightKg === null ||
    profile.packagingType === null
  ) {
    throw new MissingImpactInputError(missingFields);
  }

  return {
    energyUsageKwh: profile.energyUsageKwh,
    transportDistanceKm: profile.transportDistanceKm,
    packagingWeightKg: profile.packagingWeightKg,
    originCountry: profile.originCountry,
    packagingType: profile.packagingType,
  };
}

/**
 * CO2e total (kg) = production + transport + packaging (docs/plan-maestro.md).
 *
 * - production = energyUsageKwh * PRODUCTION electricity factor (kg CO2e/kWh)
 * - transport = transportDistanceKm * TRANSPORT factor (kg CO2e/km)
 * - packaging = packagingWeightKg * PACKAGING factor (kg CO2e/kg)
 *
 * Each component is rounded half-up to 3 decimals before summing, so totalCo2eKg always equals
 * the exact sum of the persisted component columns.
 */
export function calculateImpact(
  inputs: ImpactInputs,
  factors: ImpactFactorInput[],
): ImpactBreakdown {
  const productionFactor = selectRegionFactor(factors, "PRODUCTION", inputs.originCountry);
  const transportFactor = selectRegionFactor(factors, "TRANSPORT", inputs.originCountry);
  const packagingFactor = selectPackagingFactor(factors, inputs.packagingType);

  const productionMilli = multiplyToMilli(
    parseDecimalToMicro(inputs.energyUsageKwh),
    parseDecimalToMicro(productionFactor.value),
  );
  const transportMilli = multiplyToMilli(
    parseDecimalToMicro(inputs.transportDistanceKm),
    parseDecimalToMicro(transportFactor.value),
  );
  const packagingMilli = multiplyToMilli(
    parseDecimalToMicro(inputs.packagingWeightKg),
    parseDecimalToMicro(packagingFactor.value),
  );
  const totalMilli = productionMilli + transportMilli + packagingMilli;

  return {
    productionCo2eKg: formatMilli(productionMilli),
    transportCo2eKg: formatMilli(transportMilli),
    packagingCo2eKg: formatMilli(packagingMilli),
    totalCo2eKg: formatMilli(totalMilli),
    level: classifyLevel(totalMilli),
    formulaVersion: FORMULA_VERSION,
    factors: {
      production: toFactorRef(productionFactor),
      transport: toFactorRef(transportFactor),
      packaging: toFactorRef(packagingFactor),
    },
  };
}
