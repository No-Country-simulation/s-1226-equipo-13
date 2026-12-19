import { headers } from "next/headers";
import { getAuth } from "../auth";
import { type AuthSession, type AuthUser, authSessionSchema } from "../schemas/session.schema";

export class UnauthorizedError extends Error {}

export async function getServerSession(): Promise<AuthSession | null> {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return null;

  return authSessionSchema.parse(session);
}

export async function getServerUser(): Promise<AuthUser | null> {
  return (await getServerSession())?.user ?? null;
}

export async function requireUser(): Promise<AuthUser> {
  const user = await getServerUser();
  if (!user) throw new UnauthorizedError("Se requiere sesión activa");

  return user;
}
