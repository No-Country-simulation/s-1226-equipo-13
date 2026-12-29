import type { NextRequest } from "next/server";
import { getServerUser } from "@/modules/auth";
import {
  createFactor,
  createFactorSchema,
  factorFiltersSchema,
  listFactors,
  requireFactorAdmin,
} from "@/modules/sustainability";
import { mapFactorError } from "./factor-errors";

export async function GET(request: NextRequest) {
  const user = await getServerUser();
  if (!user) {
    return Response.json({ error: "Authentication is required." }, { status: 401 });
  }

  try {
    requireFactorAdmin(user);

    const parameters = Object.fromEntries(request.nextUrl.searchParams.entries());
    const validationResult = factorFiltersSchema.safeParse(parameters);

    if (!validationResult.success) {
      return Response.json(
        {
          error: "The factor filters are invalid.",
          details: validationResult.error.flatten(),
        },
        { status: 400 },
      );
    }

    const factors = await listFactors(validationResult.data, user);
    return Response.json({ data: factors });
  } catch (error) {
    const mapped = mapFactorError(error);
    if (mapped) return mapped;

    console.error("Failed to list environmental factors:", error);
    return Response.json(
      { error: "The environmental factors could not be loaded." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const user = await getServerUser();
  if (!user) {
    return Response.json({ error: "Authentication is required." }, { status: 401 });
  }

  try {
    requireFactorAdmin(user);

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "The request body must be valid JSON." }, { status: 400 });
    }

    const validationResult = createFactorSchema.safeParse(body);
    if (!validationResult.success) {
      return Response.json(
        {
          error: "The environmental factor payload is invalid.",
          details: validationResult.error.flatten(),
        },
        { status: 400 },
      );
    }

    const factor = await createFactor(validationResult.data, user);
    return Response.json({ data: factor }, { status: 201 });
  } catch (error) {
    const mapped = mapFactorError(error);
    if (mapped) return mapped;

    console.error("Failed to create environmental factor:", error);
    return Response.json(
      { error: "The environmental factor could not be created." },
      { status: 500 },
    );
  }
}
