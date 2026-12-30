import { getServerUser } from "@/modules/auth";
import { confirmReservation, reservationIdSchema } from "@/modules/inventory";
import { mapInventoryError } from "../../../inventory-route-errors";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: RouteContext) {
  try {
    const user = await getServerUser();

    if (!user) {
      return Response.json({ error: "Authentication is required." }, { status: 401 });
    }

    if (user.role !== "ADMIN") {
      return Response.json({ error: "Insufficient permissions." }, { status: 403 });
    }

    const { id } = await params;
    const validationResult = reservationIdSchema.safeParse(id);

    if (!validationResult.success) {
      return Response.json({ error: "The reservation id is invalid." }, { status: 400 });
    }

    const reservation = await confirmReservation(validationResult.data, user);
    return Response.json({ data: reservation });
  } catch (error) {
    const mapped = mapInventoryError(error);
    if (mapped) return mapped;

    console.error("Failed to confirm stock reservation:", error);
    return Response.json(
      { error: "The stock reservation could not be confirmed." },
      { status: 500 },
    );
  }
}
