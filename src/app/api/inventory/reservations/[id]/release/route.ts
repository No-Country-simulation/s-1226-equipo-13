import { getServerUser } from "@/modules/auth";
import { releaseReservation, reservationIdSchema } from "@/modules/inventory";
import { mapInventoryError } from "../../../inventory-route-errors";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: RouteContext) {
  try {
    const user = await getServerUser();

    if (!user) {
      return Response.json({ error: "Authentication is required." }, { status: 401 });
    }

    const { id } = await params;
    const validationResult = reservationIdSchema.safeParse(id);

    if (!validationResult.success) {
      return Response.json({ error: "The reservation id is invalid." }, { status: 400 });
    }

    const reservation = await releaseReservation(validationResult.data, user);
    return Response.json({ data: reservation });
  } catch (error) {
    const mapped = mapInventoryError(error);
    if (mapped) return mapped;

    console.error("Failed to release stock reservation:", error);
    return Response.json(
      { error: "The stock reservation could not be released." },
      { status: 500 },
    );
  }
}
