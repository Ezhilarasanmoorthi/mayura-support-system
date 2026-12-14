import type { RequestHandler } from "express";
import { createUser, listUsers, setUserActive, updateUser } from "../services/user.service.js";
import { AppError } from "../utils/appError.js";
import {
  createUserSchema,
  listUsersQuerySchema,
  setActiveSchema,
  updateUserSchema,
  userIdSchema,
} from "../validators/user.validators.js";

function parseUserId(value: unknown): number {
  const parsed = userIdSchema.safeParse(value);
  if (!parsed.success) {
    throw new AppError(404, "User not found");
  }
  return Number(parsed.data);
}

export const list: RequestHandler = async (req, res) => {
  const query = listUsersQuerySchema.parse(req.query);
  const result = await listUsers(query);
  res.status(200).json({ success: true, data: result });
};

export const create: RequestHandler = async (req, res) => {
  const input = createUserSchema.parse(req.body);
  const result = await createUser(input);

  // The response contains a password, so never let it be stored by a browser or proxy.
  res.set("Cache-Control", "no-store");
  res.status(201).json({ success: true, data: result });
};

export const update: RequestHandler = async (req, res) => {
  const input = updateUserSchema.parse(req.body);
  const user = await updateUser(parseUserId(req.params.id), input);
  res.status(200).json({ success: true, data: { user } });
};

export const setActive: RequestHandler = async (req, res) => {
  const { active } = setActiveSchema.parse(req.body);
  const user = await setUserActive(parseUserId(req.params.id), active);
  res.status(200).json({ success: true, data: { user } });
};