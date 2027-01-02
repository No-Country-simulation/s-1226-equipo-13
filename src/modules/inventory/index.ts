export { findStockSnapshots } from "./repositories/inventory.repository";
export type { BrandInventory, SetBrandInventoryInput } from "./schemas/brand-inventory.schema";
export { brandInventorySchema, setBrandInventorySchema } from "./schemas/brand-inventory.schema";
export type {
  InventoryItemInput,
  InventoryRequest,
  Reservation,
  ReservationStatus,
  StockAvailabilityItem,
  StockValidationResult,
} from "./schemas/inventory.schema";
export {
  inventoryItemSchema,
  inventoryRequestSchema,
  reservationIdSchema,
  reservationItemSchema,
  reservationSchema,
  reservationStatuses,
  reservationStatusSchema,
  stockAvailabilityItemSchema,
  stockValidationResultSchema,
} from "./schemas/inventory.schema";
export {
  BrandInventoryConflictError,
  getBrandProductInventory,
  setBrandProductInventory,
} from "./services/brand-inventory.service";
export {
  InsufficientStockError,
  type InsufficientStockItem,
  ReservationForbiddenError,
  ReservationNotFoundError,
  ReservationStateError,
} from "./services/inventory.errors";
export {
  confirmReservation,
  createReservation,
  getReservation,
  RESERVATION_TTL_MINUTES,
  releaseReservation,
  requireInventoryAdmin,
  validateStock,
} from "./services/inventory.service";
export {
  buildInventorySnapshot,
  canSetInventoryQuantity,
  evaluateStockAvailability,
  findInsufficientItems,
  type StockRequestItem,
  type StockSnapshot,
} from "./services/stock-availability.service";
