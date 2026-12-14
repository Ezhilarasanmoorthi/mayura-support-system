import type { RequestHandler } from "express";
import {
  getChatHistory,
  sendChatMessage,
  startNewConversation,
} from "../services/chat.service.js";
import { AppError } from "../utils/appError.js";
import { sendChatMessageSchema } from "../validators/chat.validators.js";

export const getMessages: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }
  const messages = await getChatHistory(req.auth.userId);
  res.status(200).json({ success: true, data: { messages } });
};

export const postMessage: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }
  const { message } = sendChatMessageSchema.parse(req.body);
  const reply = await sendChatMessage(req.auth.userId, message);
  res.status(201).json({ success: true, data: { reply } });
};

export const clear: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }
  await startNewConversation(req.auth.userId);
  res.status(200).json({ success: true, data: { cleared: true } });
};