import { getServerUser } from "@/modules/auth";
import { syncCart, syncCartSchema } from "@/modules/cart";
import { InvalidJsonBodyError, mapCartError, readJsonBody } from "../cart-route-errors";

export async function POST(request: Request) {
  try {
    const user = await getServerUser();
    if (!user) {
      return Response.json({ error: "Authentication is required." }, { status: 401 });
    }

    const validationResult = syncCartSchema.safeParse(await readJsonBody(request));
    if (!validationResult.success) {
      return Response.json(
        {
          error: "The sync request is invalid.",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    return Response.json({ data: await syncCart(user.id, validationResult.data) });
  } catch (error) {
    if (error instanceof InvalidJsonBodyError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    const mapped = mapCartError(error);
    if (mapped) return mapped;

    console.error("Failed to sync cart:", error);
    return Response.json({ error: "The cart could not be synced." }, { status: 500 });
  }
}
