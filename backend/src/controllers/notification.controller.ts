import type { RequestHandler } from "express";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notification.service.js";
import { AppError } from "../utils/appError.js";
import {
  listNotificationsQuerySchema,
  notificationIdSchema,
} from "../validators/notification.validators.js";

export const list: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }
  const query = listNotificationsQuerySchema.parse(req.query);
  const result = await listNotifications(req.auth.userId, query);
  res.status(200).json({ success: true, data: result });
};

export const readOne: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }
  const parsedId = notificationIdSchema.safeParse(req.params.id);
  if (!parsedId.success) {
    throw new AppError(404, "Notification not found");
  }
  await markNotificationRead(req.auth.userId, Number(parsedId.data));
  res.status(200).json({ success: true, data: { read: true } });
};

export const readAll: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }
  const updated = await markAllNotificationsRead(req.auth.userId);
  res.status(200).json({ success: true, data: { updated } });
};