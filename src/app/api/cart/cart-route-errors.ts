import { UnauthorizedError } from "@/modules/auth";
import { CartConflictError, CartItemNotFoundError } from "@/modules/cart";
import { InsufficientStockError } from "@/modules/inventory";

export function mapCartError(error: unknown): Response | null {
  if (error instanceof UnauthorizedError) {
    return Response.json({ error: "Authentication is required." }, { status: 401 });
  }

  if (error instanceof InsufficientStockError) {
    return Response.json(
      {
        error: "Insufficient stock.",
        code: "INSUFFICIENT_STOCK",
        details: { items: error.items },
      },
      { status: 409 },
    );
  }

  if (error instanceof CartItemNotFoundError) {
    return Response.json({ error: "Cart item not found." }, { status: 404 });
  }

  if (error instanceof CartConflictError) {
    return Response.json({ error: error.message }, { status: 409 });
  }

  return null;
}

export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new InvalidJsonBodyError();
  }
}

export class InvalidJsonBodyError extends Error {
  constructor() {
    super("The request body must be valid JSON.");
    this.name = "InvalidJsonBodyError";
  }
}
