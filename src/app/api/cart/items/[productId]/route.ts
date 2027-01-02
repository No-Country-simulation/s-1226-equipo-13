import { getServerUser } from "@/modules/auth";
import { cartProductIdSchema, removeItem, updateCartItemSchema, updateItem } from "@/modules/cart";
import { mapCartError } from "../../cart-route-errors";

type RouteContext = { params: Promise<{ productId: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const user = await getServerUser();
    if (!user) {
      return Response.json({ error: "Authentication is required." }, { status: 401 });
    }

    const { productId } = await params;
    const productValidation = cartProductIdSchema.safeParse(productId);
    if (!productValidation.success) {
      return Response.json({ error: "The product id is invalid." }, { status: 400 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "The request body must be valid JSON." }, { status: 400 });
    }

    const validationResult = updateCartItemSchema.safeParse(body);
    if (!validationResult.success) {
      return Response.json(
        {
          error: "The quantity is invalid.",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    return Response.json({
      data: await updateItem(user.id, productValidation.data, validationResult.data.quantity),
    });
  } catch (error) {
    const mapped = mapCartError(error);
    if (mapped) return mapped;

    console.error("Failed to update cart item:", error);
    return Response.json({ error: "The cart item could not be updated." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const user = await getServerUser();
    if (!user) {
      return Response.json({ error: "Authentication is required." }, { status: 401 });
    }

    const { productId } = await params;
    const validationResult = cartProductIdSchema.safeParse(productId);
    if (!validationResult.success) {
      return Response.json({ error: "The product id is invalid." }, { status: 400 });
    }

    return Response.json({ data: await removeItem(user.id, validationResult.data) });
  } catch (error) {
    const mapped = mapCartError(error);
    if (mapped) return mapped;

    console.error("Failed to remove cart item:", error);
    return Response.json({ error: "The cart item could not be removed." }, { status: 500 });
  }
}
