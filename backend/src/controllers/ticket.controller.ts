import type { RequestHandler } from "express";
import { notifyTicketCreated } from "../services/notification.events.js";
import { getTicketForViewer, listTickets } from "../services/ticket.query.service.js";
import { createTicket } from "../services/ticket.service.js";
import { AppError } from "../utils/appError.js";
import { createTicketSchema } from "../validators/ticket.validators.js";
import {
  listTicketsQuerySchema,
  ticketIdSchema,
} from "../validators/ticketQuery.validators.js";

export const create: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }

  const input = createTicketSchema.parse(req.body);
  const ticket = await createTicket(req.auth.userId, input);
  await notifyTicketCreated(Number(ticket.id));

  res.status(201).json({ success: true, data: { ticket } });
};

export const list: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }

  const query = listTicketsQuerySchema.parse(req.query);
  const result = await listTickets(req.auth, query);

  res.status(200).json({ success: true, data: result });
};

export const getOne: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }

  const parsedId = ticketIdSchema.safeParse(req.params.id);
  if (!parsedId.success) {
    throw new AppError(404, "Ticket not found");
  }

  const ticket = await getTicketForViewer(req.auth, Number(parsedId.data));

  res.status(200).json({ success: true, data: { ticket } });
};