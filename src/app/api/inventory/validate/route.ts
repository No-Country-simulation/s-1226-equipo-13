import type { NextRequest } from "next/server";
import { inventoryRequestSchema, validateStock } from "@/modules/inventory";
import { mapInventoryError } from "../inventory-route-errors";

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "The request body must be valid JSON." }, { status: 400 });
  }

  const validationResult = inventoryRequestSchema.safeParse(body);

  if (!validationResult.success) {
    return Response.json(
      {
        error: "The inventory request is invalid.",
        details: validationResult.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const result = await validateStock(validationResult.data.items);
    return Response.json({ data: result });
  } catch (error) {
    const mapped = mapInventoryError(error);
    if (mapped) return mapped;

    console.error("Failed to validate inventory:", error);
    return Response.json({ error: "The inventory could not be validated." }, { status: 500 });
  }
}
