import type { NextRequest } from "next/server";
import { catalogFiltersSchema, getProductList } from "@/modules/products";

export async function GET(request: NextRequest) {
  const parameters = Object.fromEntries(request.nextUrl.searchParams.entries());
  const validationResult = catalogFiltersSchema.safeParse(parameters);

  if (!validationResult.success) {
    return Response.json(
      {
        error: "The catalog filters are invalid.",
        details: validationResult.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const result = await getProductList(validationResult.data);
    return Response.json(result);
  } catch (error) {
    console.error("Failed to list catalog products:", error);
    return Response.json({ error: "The catalog could not be loaded." }, { status: 500 });
  }
}
