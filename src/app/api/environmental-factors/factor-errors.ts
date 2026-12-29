import {
  FactorConflictError,
  FactorForbiddenError,
  FactorNotFoundError,
} from "@/modules/sustainability";

export function mapFactorError(error: unknown): Response | null {
  if (error instanceof FactorNotFoundError) {
    return Response.json({ error: "Environmental factor not found." }, { status: 404 });
  }

  if (error instanceof FactorForbiddenError) {
    return Response.json({ error: "Insufficient permissions." }, { status: 403 });
  }

  if (error instanceof FactorConflictError) {
    return Response.json({ error: error.message }, { status: 409 });
  }

  return null;
}
