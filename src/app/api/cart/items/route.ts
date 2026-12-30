import { getServerUser } from "@/modules/auth";
import { addCartItemSchema, addItem } from "@/modules/cart";
import { InvalidJsonBodyError, mapCartError, readJsonBody } from "../cart-route-errors";

export async function POST(request: Request) {
  try {
    const user = await getServerUser();
    if (!user) {
      return Response.json({ error: "Authentication is required." }, { status: 401 });
    }

    const validationResult = addCartItemSchema.safeParse(await readJsonBody(request));
    if (!validationResult.success) {
      return Response.json(
        {
          error: "The cart item is invalid.",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    return Response.json({ data: await addItem(user.id, validationResult.data) }, { status: 201 });
  } catch (error) {
    if (error instanceof InvalidJsonBodyError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    const mapped = mapCartError(error);
    if (mapped) return mapped;

    console.error("Failed to add cart item:", error);
    return Response.json({ error: "The item could not be added to the cart." }, { status: 500 });
  }
}
