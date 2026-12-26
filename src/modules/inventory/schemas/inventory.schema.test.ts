import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { inventoryRequestSchema, reservationIdSchema, reservationSchema } from "./inventory.schema";

describe("inventoryRequestSchema", () => {
  it("accepts unique items and trims product ids", () => {
    const parsed = inventoryRequestSchema.parse({
      items: [
        { productId: " product-1 ", quantity: 2 },
        { productId: "product-2", quantity: 1_000_000 },
      ],
    });

    assert.deepEqual(parsed.items, [
      { productId: "product-1", quantity: 2 },
      { productId: "product-2", quantity: 1_000_000 },
    ]);
  });

  it("rejects an empty item list", () => {
    assert.equal(inventoryRequestSchema.safeParse({ items: [] }).success, false);
  });

  it("rejects more than 50 items", () => {
    const items = Array.from({ length: 51 }, (_, index) => ({
      productId: `product-${index}`,
      quantity: 1,
    }));

    assert.equal(inventoryRequestSchema.safeParse({ items }).success, false);
  });

  it("rejects duplicate product ids after trimming", () => {
    const result = inventoryRequestSchema.safeParse({
      items: [
        { productId: "product-1", quantity: 1 },
        { productId: " product-1", quantity: 2 },
      ],
    });

    assert.equal(result.success, false);
  });

  it("rejects invalid quantities and product ids", () => {
    const invalidPayloads = [
      { items: [{ productId: "product-1", quantity: 0 }] },
      { items: [{ productId: "product-1", quantity: -1 }] },
      { items: [{ productId: "product-1", quantity: 1.5 }] },
      { items: [{ productId: "product-1", quantity: 1_000_001 }] },
      { items: [{ productId: "product-1", quantity: "2" }] },
      { items: [{ productId: "   ", quantity: 1 }] },
      { items: [{ productId: "x".repeat(65), quantity: 1 }] },
    ];

    for (const payload of invalidPayloads) {
      assert.equal(inventoryRequestSchema.safeParse(payload).success, false);
    }
  });
});

describe("reservationIdSchema", () => {
  it("accepts a cuid reservation id", () => {
    assert.equal(reservationIdSchema.safeParse("cm1abc234def567ghi890jkl").success, true);
  });

  it("rejects invalid reservation ids", () => {
    for (const value of ["", "abc", "C123456789012345678901234", "c123", "c".repeat(32)]) {
      assert.equal(reservationIdSchema.safeParse(value).success, false);
    }
  });
});

describe("reservationSchema", () => {
  it("accepts a serialized active reservation", () => {
    const parsed = reservationSchema.parse({
      id: "cm1abc234def567ghi890jkl",
      userId: "user-1",
      status: "ACTIVE",
      expiresAt: "2026-12-26T21:15:00.000Z",
      createdAt: "2026-12-26T21:00:00.000Z",
      items: [{ productId: "product-1", quantity: 2 }],
    });

    assert.equal(parsed.status, "ACTIVE");
    assert.equal(parsed.items.length, 1);
  });

  it("rejects unknown statuses", () => {
    const result = reservationSchema.safeParse({
      id: "cm1abc234def567ghi890jkl",
      userId: "user-1",
      status: "PENDING",
      expiresAt: "2026-12-26T21:15:00.000Z",
      createdAt: "2026-12-26T21:00:00.000Z",
      items: [{ productId: "product-1", quantity: 2 }],
    });

    assert.equal(result.success, false);
  });
});
