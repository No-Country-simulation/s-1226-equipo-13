import { findCartProducts } from "../repositories/cart-product.repository";
import type { CartItemInput, CartResponse } from "../schemas/cart.schema";
import { serializeCartEntries } from "./cart-serialization";

/** Server-validated catalog view for guest carts; never trusts client prices or stock. */
export async function previewCart(items: CartItemInput[]): Promise<CartResponse> {
  if (items.length === 0) {
    return serializeCartEntries([]);
  }

  const products = await findCartProducts(items.map((item) => item.productId));
  const productById = new Map(products.map((product) => [product.id, product]));

  return serializeCartEntries(
    items.map((item) => ({
      ...item,
      product: productById.get(item.productId) ?? null,
    })),
  );
}
