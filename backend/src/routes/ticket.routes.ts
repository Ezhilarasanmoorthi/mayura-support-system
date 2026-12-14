import { Router } from "express";
import {
  claim,
  setAssignee,
  setPriority,
  setStatus,
} from "../controllers/ticketActions.controller.js";
import { getCustomerTickets } from "../controllers/ticketRelated.controller.js";
import {
  getActivities,
  getComments,
  postComment,
} from "../controllers/ticketThread.controller.js";
import { create, getOne, list } from "../controllers/ticket.controller.js";
import { authenticate, requireRole } from "../middleware/auth.middleware.js";

export const ticketRouter = Router();

// Every ticket route needs a logged-in user.
ticketRouter.use(authenticate);

// Any logged-in role can ask. The service decides which tickets they may see.
ticketRouter.get("/", list);
ticketRouter.get("/:id", getOne);

// Only customers create tickets.
ticketRouter.post("/", requireRole("CUSTOMER"), create);

// Employees take unassigned tickets.
ticketRouter.post("/:id/claim", requireRole("EMPLOYEE"), claim);

// The assigned employee or an admin can change status and priority.
ticketRouter.patch("/:id/status", requireRole("EMPLOYEE", "ADMIN"), setStatus);
ticketRouter.patch("/:id/priority", requireRole("EMPLOYEE", "ADMIN"), setPriority);

// Only admin assigns or unassigns.
ticketRouter.patch("/:id/assignee", requireRole("ADMIN"), setAssignee);

// Comments and history. The service checks who may see or write.
ticketRouter.get("/:id/comments", getComments);
ticketRouter.post("/:id/comments", postComment);
ticketRouter.get("/:id/activities", getActivities);

// Other tickets of the same customer (staff only).
ticketRouter.get("/:id/customer-tickets", requireRole("EMPLOYEE", "ADMIN"), getCustomerTickets);