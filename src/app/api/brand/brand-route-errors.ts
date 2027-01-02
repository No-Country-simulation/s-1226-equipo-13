import {
  BrandAccessForbiddenError,
  BrandNotFoundError,
  BrandSelectionRequiredError,
} from "@/modules/brands";
import { BrandInventoryConflictError } from "@/modules/inventory";
import {
  BrandProductCategoryNotFoundError,
  BrandProductNotFoundError,
  BrandProductSlugConflictError,
} from "@/modules/products";
import {
  BrandProfileNotFoundError,
  ProfileSourceTypeForbiddenError,
} from "@/modules/sustainability";

/** Shared error mapping for every `/api/brand/**` route handler. */
export function mapBrandRouteError(error: unknown): Response | null {
  if (error instanceof BrandSelectionRequiredError) {
    return Response.json({ error: "The brandId query parameter is required." }, { status: 400 });
  }

  if (error instanceof BrandProductCategoryNotFoundError) {
    return Response.json({ error: "Category not found." }, { status: 400 });
  }

  if (
    error instanceof BrandAccessForbiddenError ||
    error instanceof ProfileSourceTypeForbiddenError
  ) {
    const message =
      error instanceof ProfileSourceTypeForbiddenError
        ? "Only administrators can set a certified environmental profile."
        : "Insufficient permissions.";

    return Response.json({ error: message }, { status: 403 });
  }

  if (error instanceof BrandNotFoundError) {
    return Response.json({ error: "Brand not found." }, { status: 404 });
  }

  if (error instanceof BrandProductNotFoundError) {
    return Response.json({ error: "Product not found." }, { status: 404 });
  }

  if (error instanceof BrandProfileNotFoundError) {
    return Response.json({ error: "Environmental profile not found." }, { status: 404 });
  }

  if (error instanceof BrandProductSlugConflictError) {
    return Response.json({ error: "A product with this slug already exists." }, { status: 409 });
  }

  if (error instanceof BrandInventoryConflictError) {
    return Response.json(
      { error: "Quantity cannot be lower than the reserved stock." },
      { status: 409 },
    );
  }

  return null;
}
