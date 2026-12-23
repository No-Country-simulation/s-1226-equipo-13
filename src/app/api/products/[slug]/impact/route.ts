import { getServerUser } from "@/modules/auth";
import { productSlugSchema } from "@/modules/products";
import {
  getProductImpact,
  ImpactForbiddenError,
  ImpactProductNotFoundError,
  MissingImpactFactorError,
  MissingImpactInputError,
  recalculateProductImpact,
} from "@/modules/sustainability";

type RouteContext = { params: Promise<{ slug: string }> };

function mapImpactError(error: unknown): Response | null {
  if (error instanceof ImpactProductNotFoundError) {
    return Response.json({ error: "Product not found." }, { status: 404 });
  }

  if (error instanceof ImpactForbiddenError) {
    return Response.json({ error: "Insufficient permissions." }, { status: 403 });
  }

  if (error instanceof MissingImpactInputError) {
    return Response.json(
      {
        error: "The product environmental profile is incomplete.",
        details: { missingFields: error.fields },
      },
      { status: 422 },
    );
  }

  if (error instanceof MissingImpactFactorError) {
    return Response.json(
      {
        error: "No active environmental factor matches the product profile.",
        details: { impactType: error.impactType, context: error.context },
      },
      { status: 422 },
    );
  }

  return null;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { slug } = await params;
  const validationResult = productSlugSchema.safeParse(slug);

  if (!validationResult.success) {
    return Response.json({ error: "The product slug is invalid." }, { status: 400 });
  }

  try {
    const impact = await getProductImpact(validationResult.data);
    return Response.json({ data: impact });
  } catch (error) {
    const mapped = mapImpactError(error);
    if (mapped) return mapped;

    console.error("Failed to calculate product impact:", error);
    return Response.json({ error: "The product impact could not be calculated." }, { status: 500 });
  }
}

export async function POST(_request: Request, { params }: RouteContext) {
  const { slug } = await params;
  const validationResult = productSlugSchema.safeParse(slug);

  if (!validationResult.success) {
    return Response.json({ error: "The product slug is invalid." }, { status: 400 });
  }

  try {
    const user = await getServerUser();

    if (!user) {
      return Response.json({ error: "Authentication is required." }, { status: 401 });
    }

    const impact = await recalculateProductImpact(validationResult.data, user);
    return Response.json({ data: impact }, { status: 201 });
  } catch (error) {
    const mapped = mapImpactError(error);
    if (mapped) return mapped;

    console.error("Failed to recalculate product impact:", error);
    return Response.json(
      { error: "The product impact could not be recalculated." },
      { status: 500 },
    );
  }
}
