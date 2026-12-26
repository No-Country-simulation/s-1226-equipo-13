import { getServerUser } from "@/modules/auth";
import {
  factorIdSchema,
  getFactor,
  requireFactorAdmin,
  updateFactor,
  updateFactorSchema,
} from "@/modules/sustainability";
import { mapFactorError } from "../factor-errors";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const user = await getServerUser();
  if (!user) {
    return Response.json({ error: "Authentication is required." }, { status: 401 });
  }

  try {
    requireFactorAdmin(user);

    const { id } = await params;
    const idResult = factorIdSchema.safeParse(id);
    if (!idResult.success) {
      return Response.json({ error: "The environmental factor id is invalid." }, { status: 400 });
    }

    const factor = await getFactor(idResult.data, user);
    return Response.json({ data: factor });
  } catch (error) {
    const mapped = mapFactorError(error);
    if (mapped) return mapped;

    console.error("Failed to load environmental factor:", error);
    return Response.json(
      { error: "The environmental factor could not be loaded." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const user = await getServerUser();
  if (!user) {
    return Response.json({ error: "Authentication is required." }, { status: 401 });
  }

  try {
    requireFactorAdmin(user);

    const { id } = await params;
    const idResult = factorIdSchema.safeParse(id);
    if (!idResult.success) {
      return Response.json({ error: "The environmental factor id is invalid." }, { status: 400 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "The request body must be valid JSON." }, { status: 400 });
    }

    const validationResult = updateFactorSchema.safeParse(body);
    if (!validationResult.success) {
      return Response.json(
        {
          error: "The environmental factor update is invalid.",
          details: validationResult.error.flatten(),
        },
        { status: 400 },
      );
    }

    const factor = await updateFactor(idResult.data, validationResult.data, user);
    return Response.json({ data: factor });
  } catch (error) {
    const mapped = mapFactorError(error);
    if (mapped) return mapped;

    console.error("Failed to update environmental factor:", error);
    return Response.json(
      { error: "The environmental factor could not be updated." },
      { status: 500 },
    );
  }
}
