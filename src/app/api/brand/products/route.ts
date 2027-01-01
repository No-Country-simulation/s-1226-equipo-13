import type { NextRequest } from "next/server";
import { getServerUser } from "@/modules/auth";
import {
  brandProductListQuerySchema,
  createBrandProduct,
  createBrandProductSchema,
  listBrandProducts,
} from "@/modules/products";
import { parseBrandSelector, readJsonBody } from "../brand-request";
import { mapBrandRouteError } from "../brand-route-errors";

export async function GET(request: NextRequest) {
  const user = await getServerUser();
  if (!user) {
    return Response.json({ error: "Authentication is required." }, { status: 401 });
  }

  try {
    const parameters = Object.fromEntries(request.nextUrl.searchParams.entries());
    const validationResult = brandProductListQuerySchema.safeParse(parameters);

    if (!validationResult.success) {
      return Response.json(
        {
          error: "The product filters are invalid.",
          details: validationResult.error.flatten(),
        },
        { status: 400 },
      );
    }

    const result = await listBrandProducts(validationResult.data, user);
    return Response.json(result);
  } catch (error) {
    const mapped = mapBrandRouteError(error);
    if (mapped) return mapped;

    console.error("Failed to list brand products:", error);
    return Response.json({ error: "The products could not be loaded." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const user = await getServerUser();
  if (!user) {
    return Response.json({ error: "Authentication is required." }, { status: 401 });
  }

  try {
    const selector = parseBrandSelector(request.nextUrl.searchParams);
    if (!selector.ok) {
      return selector.response;
    }

    const jsonBody = await readJsonBody(request);
    if (!jsonBody.ok) {
      return jsonBody.response;
    }

    const validationResult = createBrandProductSchema.safeParse(jsonBody.body);
    if (!validationResult.success) {
      return Response.json(
        {
          error: "The product payload is invalid.",
          details: validationResult.error.flatten(),
        },
        { status: 400 },
      );
    }

    const product = await createBrandProduct(validationResult.data, user, selector.brandId);
    return Response.json({ data: product }, { status: 201 });
  } catch (error) {
    const mapped = mapBrandRouteError(error);
    if (mapped) return mapped;

    console.error("Failed to create brand product:", error);
    return Response.json({ error: "The product could not be created." }, { status: 500 });
  }
}
