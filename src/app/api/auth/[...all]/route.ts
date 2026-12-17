import { getAuth } from "@/modules/auth";

export const runtime = "nodejs";

async function handle(request: Request): Promise<Response> {
  return getAuth().handler(request);
}

export const GET = handle;
export const POST = handle;
