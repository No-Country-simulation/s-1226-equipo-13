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
