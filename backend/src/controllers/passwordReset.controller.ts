import type { RequestHandler } from "express";
import { requestPasswordReset, resetPassword } from "../services/passwordReset.service.js";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validators/passwordReset.validators.js";

export const forgotPassword: RequestHandler = async (req, res) => {
  const { email } = forgotPasswordSchema.parse(req.body);
  await requestPasswordReset(email);

  // The same answer whether or not the account exists.
  res.status(200).json({ success: true, data: { requested: true } });
};

export const submitPasswordReset: RequestHandler = async (req, res) => {
  const { token, password } = resetPasswordSchema.parse(req.body);
  await resetPassword(token, password);

  res.set("Cache-Control", "no-store");
  res.status(200).json({ success: true, data: { reset: true } });
};