import type { RequestHandler } from "express";
import {
  getTicketSnapshot,
  notifyStatusChanged,
  notifyTicketAssigned,
} from "../services/notification.events.js";
import {
  assignTicket,
  changePriority,
  changeStatus,
  claimTicket,
} from "../services/ticket.actions.service.js";
import { AppError } from "../utils/appError.js";
import { ticketIdSchema } from "../validators/ticketQuery.validators.js";
import {
  assignSchema,
  updatePrioritySchema,
  updateStatusSchema,
} from "../validators/ticketActions.validators.js";

function parseTicketId(value: unknown): number {
  const parsed = ticketIdSchema.safeParse(value);
  if (!parsed.success) {
    throw new AppError(404, "Ticket not found");
  }
  return Number(parsed.data);
}

export const claim: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }
  const ticket = await claimTicket(req.auth, parseTicketId(req.params.id));
  res.status(200).json({ success: true, data: { ticket } });
};

export const setStatus: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }
  const { status } = updateStatusSchema.parse(req.body);
  const ticketId = parseTicketId(req.params.id);

  const before = await getTicketSnapshot(ticketId);
  const ticket = await changeStatus(req.auth, ticketId, status);

  // Only tell the customer when the status really changed.
  if (before && before.status !== ticket.status) {
    await notifyStatusChanged(ticketId);
  }

  res.status(200).json({ success: true, data: { ticket } });
};

export const setPriority: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }
  const { priority } = updatePrioritySchema.parse(req.body);
  const ticket = await changePriority(req.auth, parseTicketId(req.params.id), priority);
  res.status(200).json({ success: true, data: { ticket } });
};

export const setAssignee: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }
  const { assigneeId } = assignSchema.parse(req.body);
  const ticketId = parseTicketId(req.params.id);

  const before = await getTicketSnapshot(ticketId);
  const ticket = await assignTicket(req.auth, ticketId, assigneeId);

  // Only tell the employee when the ticket really moved to them.
  const newAssigneeId = ticket.assignee ? Number(ticket.assignee.id) : null;
  if (before && newAssigneeId !== null && before.assigneeId !== newAssigneeId) {
    await notifyTicketAssigned(ticketId, req.auth.userId);
  }

  res.status(200).json({ success: true, data: { ticket } });
};