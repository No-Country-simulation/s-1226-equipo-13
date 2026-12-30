import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  evaluateStockAvailability,
  findInsufficientItems,
  type StockSnapshot,
} from "./stock-availability.service";

const snapshots: StockSnapshot[] = [
  { productId: "p1", quantity: 10, reserved: 4, sellable: true },
  { productId: "p2", quantity: 3, reserved: 0, sellable: true },
  { productId: "p3", quantity: 8, reserved: 8, sellable: true },
  { productId: "p4", quantity: 5, reserved: 0, sellable: false },
  { productId: "p5", quantity: 2, reserved: 5, sellable: true },
];

describe("evaluateStockAvailability", () => {
  it("computes available as quantity minus reserved", () => {
    const result = evaluateStockAvailability([{ productId: "p1", quantity: 6 }], snapshots);

    assert.deepEqual(result, [{ productId: "p1", requested: 6, available: 6, sufficient: true }]);
  });

  it("treats the exact availability boundary as sufficient", () => {
    const result = evaluateStockAvailability(
      [
        { productId: "p2", quantity: 3 },
        { productId: "p2", quantity: 4 },
      ],
      snapshots,
    );

    assert.equal(result[0]?.sufficient, true);
    assert.equal(result[1]?.sufficient, false);
    assert.equal(result[1]?.available, 3);
  });

  it("reports zero availability for missing, non-sellable or over-reserved stock", () => {
    const result = evaluateStockAvailability(
      [
        { productId: "p3", quantity: 1 },
        { productId: "p4", quantity: 1 },
        { productId: "p5", quantity: 1 },
        { productId: "missing", quantity: 2 },
      ],
      snapshots,
    );

    assert.deepEqual(
      result.map((item) => ({ productId: item.productId, available: item.available })),
      [
        { productId: "p3", available: 0 },
        { productId: "p4", available: 0 },
        { productId: "p5", available: 0 },
        { productId: "missing", available: 0 },
      ],
    );
    assert.ok(result.every((item) => !item.sufficient));
  });

  it("preserves the requested order and quantities", () => {
    const result = evaluateStockAvailability(
      [
        { productId: "p2", quantity: 1 },
        { productId: "p1", quantity: 2 },
      ],
      snapshots,
    );

    assert.deepEqual(
      result.map((item) => [item.productId, item.requested]),
      [
        ["p2", 1],
        ["p1", 2],
      ],
    );
  });
});

describe("findInsufficientItems", () => {
  it("returns only items that do not have enough stock", () => {
    const evaluated = evaluateStockAvailability(
      [
        { productId: "p1", quantity: 7 },
        { productId: "p2", quantity: 3 },
        { productId: "missing", quantity: 1 },
      ],
      snapshots,
    );

    assert.deepEqual(
      findInsufficientItems(evaluated).map((item) => item.productId),
      ["p1", "missing"],
    );
  });
});
