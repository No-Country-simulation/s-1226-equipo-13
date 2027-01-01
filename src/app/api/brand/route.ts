import type { NextRequest } from "next/server";
import { getServerUser } from "@/modules/auth";
import { resolveBrandContext } from "@/modules/brands";
import { parseBrandSelector } from "./brand-request";
import { mapBrandRouteError } from "./brand-route-errors";

export async function GET(request: NextRequest) {
  const user = await getServerUser();
  if (!user) {
    return Response.json({ error: "Authentication is required." }, { status: 401 });
  }

  try {
    const selector = parseBrandSelector(request.nextUrl.searchParams);
    if (!selector.ok) {
      return selector.response;
    }

    const context = await resolveBrandContext(user, selector.brandId);
    return Response.json({ data: context });
  } catch (error) {
    const mapped = mapBrandRouteError(error);
    if (mapped) return mapped;

    console.error("Failed to resolve brand context:", error);
    return Response.json({ error: "The brand context could not be loaded." }, { status: 500 });
  }
}
