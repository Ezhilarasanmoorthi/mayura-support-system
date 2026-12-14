import type { RequestHandler } from "express";
import { notifyCommentAdded } from "../services/notification.events.js";
import {
  addComment,
  listActivities,
  listComments,
} from "../services/ticket.thread.service.js";
import { AppError } from "../utils/appError.js";
import { commentSchema } from "../validators/comment.validators.js";
import { ticketIdSchema } from "../validators/ticketQuery.validators.js";

function parseTicketId(value: unknown): number {
  const parsed = ticketIdSchema.safeParse(value);
  if (!parsed.success) {
    throw new AppError(404, "Ticket not found");
  }
  return Number(parsed.data);
}

export const getComments: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }
  const comments = await listComments(req.auth, parseTicketId(req.params.id));
  res.status(200).json({ success: true, data: { comments } });
};

export const postComment: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }
  const { message } = commentSchema.parse(req.body);
  const ticketId = parseTicketId(req.params.id);

  const comment = await addComment(req.auth, ticketId, message);
  await notifyCommentAdded(ticketId, req.auth);

  res.status(201).json({ success: true, data: { comment } });
};

export const getActivities: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }
  const activities = await listActivities(req.auth, parseTicketId(req.params.id));
  res.status(200).json({ success: true, data: { activities } });
};