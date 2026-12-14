import type { RequestHandler } from "express";
import { changePassword, updateProfile } from "../services/profile.service.js";
import { AppError } from "../utils/appError.js";
import {
  changePasswordSchema,
  updateProfileSchema,
} from "../validators/profile.validators.js";

export const updateMyProfile: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }

  const input = updateProfileSchema.parse(req.body);
  const user = await updateProfile(req.auth.userId, input);

  res.status(200).json({ success: true, data: { user } });
};

export const changeMyPassword: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }

  const input = changePasswordSchema.parse(req.body);
  await changePassword(req.auth.userId, input);

  res.set("Cache-Control", "no-store");
  res.status(200).json({ success: true, data: { changed: true } });
};