import type { RequestHandler } from "express";
import { getCurrentUser, loginUser } from "../services/auth.service.js";
import { AppError } from "../utils/appError.js";
import { loginSchema } from "../validators/auth.validators.js";

export const login: RequestHandler = async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const result = await loginUser(email, password);

  // Never let browsers or proxies keep a copy of a login token.
  res.set("Cache-Control", "no-store");
  res.status(200).json({ success: true, data: result });
};

export const me: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }
  const user = await getCurrentUser(req.auth.userId);
  res.status(200).json({ success: true, data: { user } });
};