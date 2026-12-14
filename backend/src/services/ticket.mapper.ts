import type { Prisma } from "../generated/prisma/client.js";

// Which related data to load together with every ticket.
// Only safe, small user fields are loaded (no password data).
export const ticketInclude = {
  category: { select: { id: true, name: true } },
  customer: { select: { id: true, name: true, email: true } },
  assignee: { select: { id: true, name: true, email: true } },
} satisfies Prisma.TicketInclude;

type TicketRow = Prisma.TicketGetPayload<{ include: typeof ticketInclude }>;

interface UserSummary {
  id: string;
  name: string;
  email: string;
}

export interface PublicTicket {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  status: TicketRow["status"];
  priority: TicketRow["priority"];
  category: { id: string; name: string };
  customer: UserSummary;
  assignee: UserSummary | null;
  createdAt: string;
  updatedAt: string;
}

function toSummary(user: { id: number; name: string; email: string }): UserSummary {
  return { id: String(user.id), name: user.name, email: user.email };
}

// Turns a database row into the shape your React app expects.
export function toPublicTicket(ticket: TicketRow): PublicTicket {
  return {
    id: String(ticket.id),
    ticketNumber: ticket.ticketNumber,
    title: ticket.title,
    description: ticket.description,
    status: ticket.status,
    priority: ticket.priority,
    category: { id: String(ticket.category.id), name: ticket.category.name },
    customer: toSummary(ticket.customer),
    assignee: ticket.assignee ? toSummary(ticket.assignee) : null,
    createdAt: ticket.createdAt.toISOString(),
    updatedAt: ticket.updatedAt.toISOString(),
  };
}