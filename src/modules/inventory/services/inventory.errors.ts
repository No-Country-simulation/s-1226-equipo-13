import type { ReservationStatus } from "../schemas/inventory.schema";

export type InsufficientStockItem = {
  productId: string;
  requested: number;
  available: number;
};

export class InsufficientStockError extends Error {
  readonly items: InsufficientStockItem[];

  constructor(items: InsufficientStockItem[]) {
    super("Insufficient stock for one or more products.");
    this.name = "InsufficientStockError";
    this.items = items;
  }
}

export class ReservationNotFoundError extends Error {
  constructor(id: string) {
    super(`Stock reservation "${id}" was not found.`);
    this.name = "ReservationNotFoundError";
  }
}

export class ReservationForbiddenError extends Error {
  constructor() {
    super("The current user is not allowed to access this stock reservation.");
    this.name = "ReservationForbiddenError";
  }
}

export class ReservationStateError extends Error {
  readonly status: ReservationStatus;

  constructor(status: ReservationStatus) {
    super(`The reservation cannot be modified while it is ${status}.`);
    this.name = "ReservationStateError";
    this.status = status;
  }
}
