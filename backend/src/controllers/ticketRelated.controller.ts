import type { RequestHandler } from "express";
import { listCustomerOtherTickets } from "../services/ticket.related.service.js";
import { AppError } from "../utils/appError.js";
import { ticketIdSchema } from "../validators/ticketQuery.validators.js";

export const getCustomerTickets: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication required");
  }

  const parsedId = ticketIdSchema.safeParse(req.params.id);
  if (!parsedId.success) {
    throw new AppError(404, "Ticket not found");
  }

  const tickets = await listCustomerOtherTickets(req.auth, Number(parsedId.data));
  res.status(200).json({ success: true, data: { tickets } });
};