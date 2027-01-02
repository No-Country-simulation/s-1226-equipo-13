import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildInventorySnapshot,
  canSetInventoryQuantity,
  setBrandInventorySchema,
} from "@/modules/inventory";

describe("setBrandInventorySchema", () => {
  it("accepts integer quantities in range", () => {
    assert.equal(setBrandInventorySchema.parse({ quantity: 0 }).quantity, 0);
    assert.equal(setBrandInventorySchema.parse({ quantity: 1_000_000 }).quantity, 1_000_000);
  });

  it("rejects negative, fractional, out of range or string quantities", () => {
    for (const quantity of [-1, 1.5, 1_000_001, "5", null]) {
      assert.equal(
        setBrandInventorySchema.safeParse({ quantity }).success,
        false,
        `quantity ${String(quantity)} should be rejected`,
      );
    }
  });
});

describe("buildInventorySnapshot", () => {
  it("derives available as max(0, quantity - reserved)", () => {
    assert.deepEqual(buildInventorySnapshot(10, 4), { quantity: 10, reserved: 4, available: 6 });
    assert.deepEqual(buildInventorySnapshot(2, 5), { quantity: 2, reserved: 5, available: 0 });
  });
});

describe("canSetInventoryQuantity", () => {
  it("only allows quantities at or above the reserved stock", () => {
    assert.equal(canSetInventoryQuantity(5, 5), true);
    assert.equal(canSetInventoryQuantity(6, 5), true);
    assert.equal(canSetInventoryQuantity(4, 5), false);
  });
});
