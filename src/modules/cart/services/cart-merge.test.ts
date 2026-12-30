import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { CartItemProduct } from "../repositories/cart-product.repository";
import { fromScaledInt, multiplyDecimals, sumScaled, toScaledInt } from "./cart-math";
import { mergeCartQuantities } from "./cart-merge";
import { serializeCartEntries } from "./cart-serialization";

function buildProduct(overrides: Partial<CartItemProduct> = {}): CartItemProduct {
  return {
    id: overrides.id ?? "product-001",
    name: overrides.name ?? "Producto Eco",
    slug: overrides.slug ?? "producto-eco",
    price: (overrides.price ?? "12.50") as CartItemProduct["price"],
    currency: overrides.currency ?? "ARS",
    imageUrl: overrides.imageUrl ?? null,
    isActive: overrides.isActive ?? true,
    brand: overrides.brand ?? { name: "Marca Verde", isActive: true },
    inventory: overrides.inventory ?? { quantity: 10, reserved: 2 },
    impactCalculations: overrides.impactCalculations ?? [
      {
        totalCo2e: "0.250" as unknown as CartItemProduct["impactCalculations"][number]["totalCo2e"],
      },
    ],
  };
}

describe("cart merge and pricing", () => {
  it("suma cantidades del mismo producto y une el resto ordenado", () => {
    assert.deepEqual(
      mergeCartQuantities(
        [
          { productId: "A", quantity: 1 },
          { productId: "C", quantity: 3 },
        ],
        [
          { productId: "A", quantity: 2 },
          { productId: "B", quantity: 1 },
        ],
      ),
      [
        { productId: "A", quantity: 3 },
        { productId: "B", quantity: 1 },
        { productId: "C", quantity: 3 },
      ],
    );
    assert.deepEqual(mergeCartQuantities([], [{ productId: "A", quantity: 2 }]), [
      { productId: "A", quantity: 2 },
    ]);
  });

  it("calcula decimales con aritmética entera sin punto flotante", () => {
    assert.equal(toScaledInt("12.50", 2), 1250n);
    assert.equal(fromScaledInt(1250n, 2), "12.50");
    assert.equal(multiplyDecimals("0.250", 3, 3), 750n);
    assert.equal(fromScaledInt(sumScaled([1250n, 2500n]), 2), "37.50");
  });

  it("serializa precios, subtotales, stock disponible e impacto desde el catálogo", () => {
    const result = serializeCartEntries([
      { productId: "product-001", quantity: 2, product: buildProduct() },
      {
        productId: "product-002",
        quantity: 3,
        product: buildProduct({
          id: "product-002",
          name: "Producto Inactivo",
          isActive: false,
        }),
      },
      { productId: "product-003", quantity: 1, product: null },
    ]);

    assert.equal(result.totalItems, 6);
    assert.equal(result.totalSubtotal, "25.00");
    assert.equal(result.totalCo2eKg, null);
    assert.equal(result.items[0]?.availableStock, 8);
    assert.equal(result.items[0]?.lineSubtotal, "25.00");
    assert.equal(result.items[0]?.lineCo2eKg, "0.500");
    assert.equal(result.items[1]?.sellable, false);
    assert.equal(result.items[1]?.lineSubtotal, "0.00");
    assert.equal(result.items[2]?.name, "Producto no disponible");
    assert.equal(result.items[2]?.availableStock, 0);
  });
});
