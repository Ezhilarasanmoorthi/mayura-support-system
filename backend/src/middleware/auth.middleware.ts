import type { RequestHandler } from "express";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/appError.js";
import { verifyAccessToken, type Role } from "../utils/jwt.js";

// Use on any route that needs a logged-in user.
export const authenticate: RequestHandler = async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    throw new AppError(401, "Authentication required");
  }

  const payload = verifyAccessToken(header.slice(7).trim());

  // Check the database every time, so a disabled user or a changed role
  // takes effect straight away, even if their token is still valid.
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, role: true, isActive: true },
  });

  if (!user || !user.isActive) {
    throw new AppError(401, "Invalid or expired token");
  }

  req.auth = { userId: user.id, role: user.role };
  next();
};

// Use after "authenticate", for example: requireRole("ADMIN", "EMPLOYEE")
export function requireRole(...allowedRoles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.auth) {
      throw new AppError(401, "Authentication required");
    }
    if (!allowedRoles.includes(req.auth.role)) {
      throw new AppError(403, "You do not have permission to do this");
    }
    next();
  };
}