import type { NextRequest } from "next/server";
import { getServerUser } from "@/modules/auth";
import {
  getBrandProductInventory,
  setBrandInventorySchema,
  setBrandProductInventory,
} from "@/modules/inventory";
import { productIdSchema } from "@/modules/products";
import { parseBrandSelector, readJsonBody } from "../../../brand-request";
import { mapBrandRouteError } from "../../../brand-route-errors";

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

    const inventory = await getBrandProductInventory(idResult.data, user, selector.brandId);
    return Response.json({ data: inventory });
  } catch (error) {
    const mapped = mapBrandRouteError(error);
    if (mapped) return mapped;

    console.error("Failed to load brand inventory:", error);
    return Response.json({ error: "The stock could not be loaded." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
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

    const validationResult = setBrandInventorySchema.safeParse(jsonBody.body);
    if (!validationResult.success) {
      return Response.json(
        {
          error: "The stock payload is invalid.",
          details: validationResult.error.flatten(),
        },
        { status: 400 },
      );
    }

    const inventory = await setBrandProductInventory(
      idResult.data,
      validationResult.data.quantity,
      user,
      selector.brandId,
    );
    return Response.json({ data: inventory });
  } catch (error) {
    const mapped = mapBrandRouteError(error);
    if (mapped) return mapped;

    console.error("Failed to update brand inventory:", error);
    return Response.json({ error: "The stock could not be updated." }, { status: 500 });
  }
}
