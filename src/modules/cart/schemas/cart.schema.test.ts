import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  addCartItemSchema,
  previewCartSchema,
  syncCartSchema,
  updateCartItemSchema,
} from "./cart.schema";

describe("cart schemas", () => {
  it("valida cantidades enteras positivas y_default de una unidad", () => {
    assert.deepEqual(addCartItemSchema.parse({ productId: "product-001" }), {
      productId: "product-001",
      quantity: 1,
    });
    assert.equal(addCartItemSchema.safeParse({ productId: "a", quantity: 0 }).success, false);
    assert.equal(addCartItemSchema.safeParse({ productId: "a", quantity: -2 }).success, false);
    assert.equal(addCartItemSchema.safeParse({ productId: "a", quantity: 1.5 }).success, false);
    assert.equal(addCartItemSchema.safeParse({ productId: "a", quantity: "2" }).success, false);
    assert.equal(addCartItemSchema.safeParse({ productId: "   ", quantity: 1 }).success, false);
  });

  it("rechaza cantidades inválidas al actualizar", () => {
    assert.equal(updateCartItemSchema.safeParse({ quantity: 3 }).success, true);
    assert.equal(updateCartItemSchema.safeParse({ quantity: 0 }).success, false);
    assert.equal(updateCartItemSchema.safeParse({ quantity: 2.5 }).success, false);
  });

  it("exige operationId UUID y productos únicos en sincronización", () => {
    const operationId = "123e4567-e89b-12d3-a456-426614174000";
    assert.equal(syncCartSchema.safeParse({ operationId, items: [] }).success, true);
    assert.equal(
      syncCartSchema.safeParse({
        operationId,
        items: [{ productId: "a", quantity: 2 }],
      }).success,
      true,
    );
    assert.equal(
      syncCartSchema.safeParse({
        operationId: "not-a-uuid",
        items: [{ productId: "a", quantity: 1 }],
      }).success,
      false,
    );
    assert.equal(
      syncCartSchema.safeParse({
        operationId,
        items: [
          { productId: "a", quantity: 1 },
          { productId: "a", quantity: 2 },
        ],
      }).success,
      false,
    );
  });

  it("rechaza productos duplicados en la vista previa", () => {
    assert.equal(previewCartSchema.safeParse({ items: [] }).success, true);
    assert.equal(
      previewCartSchema.safeParse({
        items: [
          { productId: "a", quantity: 1 },
          { productId: "a", quantity: 1 },
        ],
      }).success,
      false,
    );
  });
});
