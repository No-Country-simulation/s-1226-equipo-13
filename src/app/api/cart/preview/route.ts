import { previewCart, previewCartSchema } from "@/modules/cart";
import { InvalidJsonBodyError, mapCartError, readJsonBody } from "../cart-route-errors";

export async function POST(request: Request) {
  try {
    const validationResult = previewCartSchema.safeParse(await readJsonBody(request));
    if (!validationResult.success) {
      return Response.json(
        {
          error: "The cart preview request is invalid.",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    return Response.json({ data: await previewCart(validationResult.data.items) });
  } catch (error) {
    if (error instanceof InvalidJsonBodyError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    const mapped = mapCartError(error);
    if (mapped) return mapped;

    console.error("Failed to preview cart:", error);
    return Response.json({ error: "The cart could not be previewed." }, { status: 500 });
  }
}
