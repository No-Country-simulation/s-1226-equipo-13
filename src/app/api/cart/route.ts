import { getServerUser } from "@/modules/auth";
import { clearCart, getCart } from "@/modules/cart";
import { mapCartError } from "./cart-route-errors";

export async function GET() {
  try {
    const user = await getServerUser();
    if (!user) {
      return Response.json({ error: "Authentication is required." }, { status: 401 });
    }

    return Response.json({ data: await getCart(user.id) });
  } catch (error) {
    const mapped = mapCartError(error);
    if (mapped) return mapped;

    console.error("Failed to load cart:", error);
    return Response.json({ error: "The cart could not be loaded." }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const user = await getServerUser();
    if (!user) {
      return Response.json({ error: "Authentication is required." }, { status: 401 });
    }

    return Response.json({ data: await clearCart(user.id) });
  } catch (error) {
    const mapped = mapCartError(error);
    if (mapped) return mapped;

    console.error("Failed to clear cart:", error);
    return Response.json({ error: "The cart could not be cleared." }, { status: 500 });
  }
}
