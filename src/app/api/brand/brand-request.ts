import { brandIdSchema } from "@/modules/brands";

export type BrandSelectorResult =
  { ok: true; brandId: string | null } | { ok: false; response: Response };

/**
 * Reads the optional `brandId` query selector. For a `BRAND_MANAGER` the selector is only a
 * cross-brand attempt check (the scope always comes from membership); `ADMIN` uses it to pick a
 * brand. Validation here is format-only, authorization stays in the service layer.
 */
export function parseBrandSelector(searchParams: URLSearchParams): BrandSelectorResult {
  const raw = searchParams.get("brandId");

  if (raw === null) {
    return { ok: true, brandId: null };
  }

  const parsed = brandIdSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      response: Response.json(
        { error: "The brandId query parameter is invalid." },
        { status: 400 },
      ),
    };
  }

  return { ok: true, brandId: parsed.data };
}

export type JsonBodyResult = { ok: true; body: unknown } | { ok: false; response: Response };

export async function readJsonBody(request: Request): Promise<JsonBodyResult> {
  try {
    return { ok: true, body: await request.json() };
  } catch {
    return {
      ok: false,
      response: Response.json({ error: "The request body must be valid JSON." }, { status: 400 }),
    };
  }
}
