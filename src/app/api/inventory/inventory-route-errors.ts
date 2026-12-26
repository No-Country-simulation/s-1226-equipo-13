import {
  InsufficientStockError,
  ReservationForbiddenError,
  ReservationNotFoundError,
  ReservationStateError,
} from "@/modules/inventory";

export function mapInventoryError(error: unknown): Response | null {
  if (error instanceof InsufficientStockError) {
    return Response.json(
      { error: "Insufficient stock.", details: { items: error.items } },
      { status: 409 },
    );
  }

  if (error instanceof ReservationNotFoundError) {
    return Response.json({ error: "Reservation not found." }, { status: 404 });
  }

  if (error instanceof ReservationForbiddenError) {
    return Response.json({ error: "Insufficient permissions." }, { status: 403 });
  }

  if (error instanceof ReservationStateError) {
    return Response.json(
      { error: error.message, details: { status: error.status } },
      { status: 409 },
    );
  }

  return null;
}
