export type {
  BrandEnvironmentalProfile,
  ReplaceBrandProfileInput,
} from "./schemas/brand-profile.schema";
export {
  brandEnvironmentalProfileSchema,
  replaceBrandProfileSchema,
} from "./schemas/brand-profile.schema";
export {
  type CreateFactorInput,
  createFactorSchema,
  type EnvironmentalFactor,
  environmentalFactorSchema,
  type FactorFilters,
  factorFiltersSchema,
  factorIdSchema,
  type UpdateFactorInput,
  updateFactorSchema,
} from "./schemas/factor.schema";
export {
  type ImpactBreakdown,
  type ImpactCalculationResult,
  type ImpactFactorInput,
  type ImpactFactorRef,
  type ImpactFactorType,
  type ImpactInputs,
  type ImpactLevel,
  type ImpactProfileInput,
  type ImpactSourceType,
  impactBreakdownSchema,
  impactCalculationResultSchema,
  impactFactorRefSchema,
  impactFactorTypeSchema,
  impactLevelSchema,
  impactSourceTypeSchema,
  type ProductImpact,
  productImpactSchema,
} from "./schemas/impact.schema";
export {
  BrandProfileNotFoundError,
  getBrandProductProfile,
  ProfileSourceTypeForbiddenError,
  replaceBrandProductProfile,
  resolveProfileSourceType,
} from "./services/brand-profile.service";
export {
  createFactor,
  FactorConflictError,
  FactorForbiddenError,
  FactorNotFoundError,
  getFactor,
  listFactors,
  requireFactorAdmin,
  updateFactor,
} from "./services/factor.service";
export {
  getProductImpact,
  ImpactForbiddenError,
  ImpactProductNotFoundError,
  recalculateProductImpact,
} from "./services/impact.service";
export {
  buildImpactInputs,
  calculateImpact,
  FORMULA_VERSION,
  LOW_IMPACT_MAX_KG,
  MEDIUM_IMPACT_MAX_KG,
  MissingImpactFactorError,
  MissingImpactInputError,
} from "./services/impact-calculator.service";
