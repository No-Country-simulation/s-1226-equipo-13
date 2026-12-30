import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mapInventoryError } from "@/app/api/inventory/inventory-route-errors";
import type { AuthUser } from "@/modules/auth";
import {
  InsufficientStockError,
  RESERVATION_TTL_MINUTES,
  ReservationForbiddenError,
  ReservationNotFoundError,
  ReservationStateError,
  requireInventoryAdmin,
  reservationStatuses,
} from "@/modules/inventory";

function makeUser(role: AuthUser["role"]): AuthUser {
  return {
    id: "user-1",
    name: "Test User",
    email: "test@example.com",
    emailVerified: true,
    image: null,
    role,
    createdAt: new Date(0),
    updatedAt: new Date(0),
  };
}

describe("mapInventoryError", () => {
  it("maps insufficient stock to a 409 with item details", async () => {
    const response = mapInventoryError(
      new InsufficientStockError([{ productId: "product-1", requested: 2, available: 1 }]),
    );

    assert.ok(response);
    assert.equal(response.status, 409);
    const body = await response.json();
    assert.equal(body.error, "Insufficient stock.");
    assert.deepEqual(body.details.items, [{ productId: "product-1", requested: 2, available: 1 }]);
  });

  it("maps missing and forbidden reservations to 404 and 403", async () => {
    const notFound = mapInventoryError(new ReservationNotFoundError("c123"));
    assert.ok(notFound);
    assert.equal(notFound.status, 404);
    assert.equal((await notFound.json()).error, "Reservation not found.");

    const forbidden = mapInventoryError(new ReservationForbiddenError());
    assert.ok(forbidden);
    assert.equal(forbidden.status, 403);
    assert.equal((await forbidden.json()).error, "Insufficient permissions.");
  });

  it("maps every non-active reservation state to a 409 with the status", async () => {
    for (const status of reservationStatuses) {
      const response = mapInventoryError(new ReservationStateError(status));
      assert.ok(response);
      assert.equal(response.status, 409);
      const body = await response.json();
      assert.equal(body.details.status, status);
    }
  });

  it("returns null for unrelated errors", () => {
    assert.equal(mapInventoryError(new Error("boom")), null);
  });
});

describe("reservation policy", () => {
  it("keeps the reservation TTL at 15 minutes", () => {
    assert.equal(RESERVATION_TTL_MINUTES, 15);
  });

  it("allows only ADMIN to confirm reservations", () => {
    assert.doesNotThrow(() => requireInventoryAdmin(makeUser("ADMIN")));
    assert.throws(() => requireInventoryAdmin(makeUser("CUSTOMER")), ReservationForbiddenError);
    assert.throws(
      () => requireInventoryAdmin(makeUser("BRAND_MANAGER")),
      ReservationForbiddenError,
    );
  });
});
