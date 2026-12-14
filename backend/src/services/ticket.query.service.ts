import { prisma } from "../config/prisma.js";
import type { Prisma } from "../generated/prisma/client.js";
import { AppError } from "../utils/appError.js";
import type { AuthTokenPayload } from "../utils/jwt.js";
import type { ListTicketsQuery } from "../validators/ticketQuery.validators.js";
import { ticketInclude, toPublicTicket, type PublicTicket } from "./ticket.mapper.js";

// Which tickets this person is allowed to see in a list.
function visibleTickets(
  viewer: AuthTokenPayload,
  scope: ListTicketsQuery["scope"],
): Prisma.TicketWhereInput {
  if (viewer.role === "ADMIN") {
    return {};
  }
  if (viewer.role === "CUSTOMER") {
    return { customerId: viewer.userId };
  }
  // EMPLOYEE
  if (scope === "available") {
    return { assigneeId: null, status: { not: "CLOSED" } };
  }
  return { assigneeId: viewer.userId };
}

export interface TicketListResult {
  tickets: PublicTicket[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export async function listTickets(
  viewer: AuthTokenPayload,
  query: ListTicketsQuery,
): Promise<TicketListResult> {
  const filters: Prisma.TicketWhereInput = {
    ...(query.status ? { status: query.status } : {}),
    ...(query.priority ? { priority: query.priority } : {}),
    ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    ...(query.search
      ? {
          OR: [
            { title: { contains: query.search } },
            { ticketNumber: { contains: query.search } },
          ],
        }
      : {}),
  };

  // The access rule always applies. Filters can only narrow the result.
  const where: Prisma.TicketWhereInput = {
    AND: [visibleTickets(viewer, query.scope), filters],
  };

  const showNewestFirst = viewer.role === "EMPLOYEE" && query.scope === "available";
  const orderBy: Prisma.TicketOrderByWithRelationInput[] = showNewestFirst
    ? [{ createdAt: "desc" }, { id: "desc" }]
    : [{ updatedAt: "desc" }, { id: "desc" }];

  const [rows, total] = await Promise.all([
    prisma.ticket.findMany({
      where,
      include: ticketInclude,
      orderBy,
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    prisma.ticket.count({ where }),
  ]);

  return {
    tickets: rows.map(toPublicTicket),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function getTicketForViewer(
  viewer: AuthTokenPayload,
  ticketId: number,
): Promise<PublicTicket> {
  let where: Prisma.TicketWhereInput;

  if (viewer.role === "ADMIN") {
    where = { id: ticketId };
  } else if (viewer.role === "CUSTOMER") {
    where = { id: ticketId, customerId: viewer.userId };
  } else {
    // An employee can open tickets assigned to them, or unassigned ones.
    where = {
      id: ticketId,
      OR: [{ assigneeId: viewer.userId }, { assigneeId: null }],
    };
  }

  const ticket = await prisma.ticket.findFirst({ where, include: ticketInclude });

  // The same message whether the ticket does not exist or is not yours.
  if (!ticket) {
    throw new AppError(404, "Ticket not found");
  }
  return toPublicTicket(ticket);
}