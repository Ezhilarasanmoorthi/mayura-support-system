import jwt, { type SignOptions } from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";
import { AppError } from "./appError.js";

const ISSUER = "mayura-support-api";

export const ROLES = ["ADMIN", "EMPLOYEE", "CUSTOMER"] as const;
export type Role = (typeof ROLES)[number];

export interface AuthTokenPayload {
  userId: number;
  role: Role;
}

// The token must contain a numeric user id ("sub") and a valid role.
const tokenPayloadSchema = z.object({
  sub: z.string().regex(/^\d+$/),
  role: z.enum(ROLES),
});

export function signAccessToken(payload: AuthTokenPayload): string {
  const options: SignOptions = {
    algorithm: "HS256",
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    issuer: ISSUER,
    subject: String(payload.userId),
  };
  return jwt.sign({ role: payload.role }, env.JWT_SECRET, options);
}

export function verifyAccessToken(token: string): AuthTokenPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: ISSUER,
    });
    const result = tokenPayloadSchema.safeParse(decoded);
    if (!result.success) {
      throw new Error("Bad token payload");
    }
    return { userId: Number(result.data.sub), role: result.data.role };
  } catch {
    // Same message for every problem, so attackers learn nothing.
    throw new AppError(401, "Invalid or expired token");
  }
}