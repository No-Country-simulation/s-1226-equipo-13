import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  addGuestItem,
  clearGuestCart,
  createEmptyGuestCart,
  GUEST_CART_STORAGE_KEY,
  GUEST_CART_VERSION,
  parseGuestCart,
  readGuestCart,
  removeGuestItem,
  setGuestItemQuantity,
  writeGuestCart,
} from "./cart-storage";

describe("guest cart storage", () => {
  it("agrega productos y acumula cantidades sin duplicar registros", () => {
    const cart = createEmptyGuestCart("2026-12-30T00:00:00.000Z");
    const once = addGuestItem(cart, "product-001", 1, "2026-12-30T00:01:00.000Z");
    const twice = addGuestItem(once, "product-001", 2, "2026-12-30T00:02:00.000Z");
    const withOther = addGuestItem(twice, "product-002", 1, "2026-12-30T00:03:00.000Z");

    assert.equal(withOther.version, GUEST_CART_VERSION);
    assert.deepEqual(withOther.items, [
      { productId: "product-001", quantity: 3 },
      { productId: "product-002", quantity: 1 },
    ]);
    assert.equal(withOther.updatedAt, "2026-12-30T00:03:00.000Z");
  });

  it("modifica y elimina cantidades", () => {
    const cart = addGuestItem(addGuestItem(createEmptyGuestCart(), "a", 2), "b", 1);
    const updated = setGuestItemQuantity(cart, "a", 5);
    assert.equal(updated.items.find((item) => item.productId === "a")?.quantity, 5);

    const removed = removeGuestItem(updated, "b");
    assert.deepEqual(removed.items, [{ productId: "a", quantity: 5 }]);
  });

  it("recupera un carrito válido y tolera JSON inválido o estructura corrupta", () => {
    const raw = JSON.stringify({
      version: 1,
      items: [{ productId: "a", quantity: 2 }],
      updatedAt: "2026-12-30T00:00:00.000Z",
    });
    assert.deepEqual(parseGuestCart(raw).items, [{ productId: "a", quantity: 2 }]);

    assert.deepEqual(parseGuestCart("{").items, []);
    assert.deepEqual(parseGuestCart("null").items, []);
    assert.deepEqual(parseGuestCart(JSON.stringify({ version: 99, items: [] })).items, []);
  });

  it("descarta cantidades inválidas y deduplica productos corruptos", () => {
    const raw = JSON.stringify({
      version: 1,
      items: [
        { productId: "a", quantity: -1 },
        { productId: "b", quantity: 1.5 },
        { productId: "c", quantity: 0 },
        { productId: "../secret", quantity: 2 },
        { productId: "a", quantity: 2 },
        { productId: "a", quantity: 3 },
      ],
      updatedAt: "not-a-date",
    });
    const parsed = parseGuestCart(raw);
    assert.deepEqual(parsed.items, [{ productId: "a", quantity: 5 }]);
    assert.ok(Number.isNaN(Date.parse(parsed.updatedAt)) === false);
  });

  it("persiste, recupera y limpia localStorage sin romper ante fallos", () => {
    const store = new Map<string, string>();
    const fakeStorage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
    };
    Object.defineProperty(globalThis, "window", {
      value: { localStorage: fakeStorage },
      configurable: true,
    });

    const cart = addGuestItem(createEmptyGuestCart(), "product-001", 4);
    assert.equal(writeGuestCart(cart), true);
    assert.deepEqual(readGuestCart()?.items, cart.items);

    clearGuestCart();
    assert.deepEqual(readGuestCart()?.items, []);

    Object.defineProperty(globalThis, "window", {
      value: {
        localStorage: {
          getItem: () => {
            throw new Error("blocked");
          },
          setItem: () => {
            throw new Error("quota exceeded");
          },
          removeItem: () => {
            throw new Error("blocked");
          },
        },
      },
      configurable: true,
    });
    assert.equal(readGuestCart(), null);
    assert.equal(writeGuestCart(cart), false);
    assert.doesNotThrow(() => clearGuestCart());
    assert.equal(store.has(GUEST_CART_STORAGE_KEY), false);

    Reflect.deleteProperty(globalThis, "window");
  });
});
