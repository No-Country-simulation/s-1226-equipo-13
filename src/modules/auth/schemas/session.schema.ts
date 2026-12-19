import { z } from "zod";

export const authRoles = ["CUSTOMER", "BRAND_MANAGER", "ADMIN"] as const;

const userSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    email: z.email(),
    emailVerified: z.boolean(),
    image: z.string().nullable(),
    role: z.enum(authRoles),
    createdAt: z.date(),
    updatedAt: z.date(),
  })
  .passthrough();

const sessionSchema = z
  .object({
    id: z.string(),
    userId: z.string(),
    token: z.string(),
    expiresAt: z.date(),
    createdAt: z.date(),
    updatedAt: z.date(),
    ipAddress: z.string().nullable(),
    userAgent: z.string().nullable(),
  })
  .passthrough();

export const authSessionSchema = z.object({
  session: sessionSchema,
  user: userSchema,
});

export type AuthSession = z.infer<typeof authSessionSchema>;
export type AuthUser = z.infer<typeof userSchema>;
