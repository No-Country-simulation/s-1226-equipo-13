import type { NextRequest } from "next/server";
import { getServerUser } from "@/modules/auth";
import {
  deactivateBrandProduct,
  getBrandProduct,
  productIdSchema,
  updateBrandProduct,
  updateBrandProductSchema,
} from "@/modules/products";
import { parseBrandSelector, readJsonBody } from "../../brand-request";
import { mapBrandRouteError } from "../../brand-route-errors";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: RouteContext) {
  const user = await getServerUser();
  if (!user) {
    return Response.json({ error: "Authentication is required." }, { status: 401 });
  }

  try {
    const selector = parseBrandSelector(request.nextUrl.searchParams);
    if (!selector.ok) {
      return selector.response;
    }

    const { id } = await params;
    const idResult = productIdSchema.safeParse(id);
    if (!idResult.success) {
      return Response.json({ error: "The product id is invalid." }, { status: 400 });
    }

    const product = await getBrandProduct(idResult.data, user, selector.brandId);
    return Response.json({ data: product });
  } catch (error) {
    const mapped = mapBrandRouteError(error);
    if (mapped) return mapped;

    console.error("Failed to load brand product:", error);
    return Response.json({ error: "The product could not be loaded." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const user = await getServerUser();
  if (!user) {
    return Response.json({ error: "Authentication is required." }, { status: 401 });
  }

  try {
    const selector = parseBrandSelector(request.nextUrl.searchParams);
    if (!selector.ok) {
      return selector.response;
    }

    const { id } = await params;
    const idResult = productIdSchema.safeParse(id);
    if (!idResult.success) {
      return Response.json({ error: "The product id is invalid." }, { status: 400 });
    }

    const jsonBody = await readJsonBody(request);
    if (!jsonBody.ok) {
      return jsonBody.response;
    }

    const validationResult = updateBrandProductSchema.safeParse(jsonBody.body);
    if (!validationResult.success) {
      return Response.json(
        {
          error: "The product update is invalid.",
          details: validationResult.error.flatten(),
        },
        { status: 400 },
      );
    }

    const product = await updateBrandProduct(
      idResult.data,
      validationResult.data,
      user,
      selector.brandId,
    );
    return Response.json({ data: product });
  } catch (error) {
    const mapped = mapBrandRouteError(error);
    if (mapped) return mapped;

    console.error("Failed to update brand product:", error);
    return Response.json({ error: "The product could not be updated." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const user = await getServerUser();
  if (!user) {
    return Response.json({ error: "Authentication is required." }, { status: 401 });
  }

  try {
    const selector = parseBrandSelector(request.nextUrl.searchParams);
    if (!selector.ok) {
      return selector.response;
    }

    const { id } = await params;
    const idResult = productIdSchema.safeParse(id);
    if (!idResult.success) {
      return Response.json({ error: "The product id is invalid." }, { status: 400 });
    }

    const product = await deactivateBrandProduct(idResult.data, user, selector.brandId);
    return Response.json({ data: product });
  } catch (error) {
    const mapped = mapBrandRouteError(error);
    if (mapped) return mapped;

    console.error("Failed to deactivate brand product:", error);
    return Response.json({ error: "The product could not be deactivated." }, { status: 500 });
  }
}
