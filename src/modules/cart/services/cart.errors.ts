export class CartItemNotFoundError extends Error {
  constructor(productId: string) {
    super(`Cart item "${productId}" was not found.`);
    this.name = "CartItemNotFoundError";
  }
}

export class CartConflictError extends Error {
  constructor() {
    super("The cart was modified concurrently. Please retry.");
    this.name = "CartConflictError";
  }
}
