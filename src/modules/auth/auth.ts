import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { getServerEnv } from "@/config/env";
import { getPrisma } from "@/lib/prisma";
import { authRoles } from "./schemas/session.schema";

function createAuth() {
  const { BETTER_AUTH_SECRET, BETTER_AUTH_URL } = getServerEnv();

  return betterAuth({
    appName: "EcoShop",
    baseURL: BETTER_AUTH_URL,
    secret: BETTER_AUTH_SECRET,
    database: prismaAdapter(getPrisma(), { provider: "postgresql" }),
    emailAndPassword: { enabled: true },
    user: {
      additionalFields: {
        role: {
          type: [...authRoles],
          required: true,
          input: false,
          defaultValue: "CUSTOMER",
        },
      },
    },
  });
}

type Auth = ReturnType<typeof createAuth>;

let auth: Auth | undefined;

export function getAuth(): Auth {
  auth ??= createAuth();
  return auth;
}
