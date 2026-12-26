import type { NextRequest } from "next/server";
import { getServerUser } from "@/modules/auth";
import { createReservation, inventoryRequestSchema } from "@/modules/inventory";
import { mapInventoryError } from "../inventory-route-errors";

export async function POST(request: NextRequest) {
  try {
    const user = await getServerUser();

    if (!user) {
      return Response.json({ error: "Authentication is required." }, { status: 401 });
    }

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
          error: "The reservation request is invalid.",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const reservation = await createReservation(user.id, validationResult.data.items);
    return Response.json({ data: reservation }, { status: 201 });
  } catch (error) {
    const mapped = mapInventoryError(error);
    if (mapped) return mapped;

    console.error("Failed to create stock reservation:", error);
    return Response.json({ error: "The stock reservation could not be created." }, { status: 500 });
  }
}
