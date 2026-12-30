import type { CartRecord } from "../repositories/cart.repository";
import type { CartEntry, CartItemProduct } from "../repositories/cart-product.repository";
import { type CartItemResponse, type CartResponse, EMPTY_CART } from "../schemas/cart.schema";
import { fromScaledInt, multiplyDecimals, sumScaled, toScaledInt } from "./cart-math";

export { EMPTY_CART };

const PRICE_SCALE = 2;
const CO2E_SCALE = 3;

export function serializeCartEntries(entries: CartEntry[]): CartResponse {
  const ordered = [...entries].sort((left, right) => left.productId.localeCompare(right.productId));
  if (ordered.length === 0) return EMPTY_CART;

  let totalItems = 0;
  let allHaveCo2e = true;
  const subtotals: bigint[] = [];
  const lineCo2e: bigint[] = [];
  const items: CartItemResponse[] = ordered.map((entry) => {
    const product: CartItemProduct | null = entry.product;
    const availableStock = Math.max(
      0,
      (product?.inventory?.quantity ?? 0) - (product?.inventory?.reserved ?? 0),
    );
    const sellable =
      product?.isActive === true && product.brand.isActive && product.inventory !== null;
    const unitPriceCents = product ? toScaledInt(product.price, PRICE_SCALE) : 0n;
    const lineSubtotal = sellable ? unitPriceCents * BigInt(entry.quantity) : 0n;
    const co2ePerUnit = product?.impactCalculations[0]?.totalCo2e ?? null;
    const co2eLine =
      sellable && co2ePerUnit ? multiplyDecimals(co2ePerUnit, CO2E_SCALE, entry.quantity) : null;

    totalItems += entry.quantity;
    if (sellable) {
      subtotals.push(lineSubtotal);
    } else {
      allHaveCo2e = false;
    }
    if (co2eLine === null) {
      allHaveCo2e = false;
    } else {
      lineCo2e.push(co2eLine);
    }

    return {
      productId: entry.productId,
      name: product?.name ?? "Producto no disponible",
      slug: product?.slug ?? "",
      brandName: product?.brand.name ?? "",
      imageUrl: product?.imageUrl ?? null,
      unitPrice: fromScaledInt(unitPriceCents, PRICE_SCALE),
      currency: product?.currency ?? "ARS",
      quantity: entry.quantity,
      lineSubtotal: fromScaledInt(lineSubtotal, PRICE_SCALE),
      availableStock,
      sellable,
      co2ePerUnitKg: co2ePerUnit
        ? fromScaledInt(toScaledInt(co2ePerUnit, CO2E_SCALE), CO2E_SCALE)
        : null,
      lineCo2eKg: co2eLine ? fromScaledInt(co2eLine, CO2E_SCALE) : null,
    };
  });

  return {
    items,
    totalItems,
    totalSubtotal: fromScaledInt(sumScaled(subtotals), PRICE_SCALE),
    currency: items.find((item) => item.sellable)?.currency ?? "ARS",
    totalCo2eKg:
      allHaveCo2e && lineCo2e.length > 0 ? fromScaledInt(sumScaled(lineCo2e), CO2E_SCALE) : null,
  };
}

export function serializeCart(record: CartRecord | null): CartResponse {
  if (!record) return EMPTY_CART;
  return serializeCartEntries(
    record.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      product: item.product,
    })),
  );
}
