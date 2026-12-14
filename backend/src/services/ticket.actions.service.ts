import { prisma } from "../config/prisma.js";
import type { Prisma } from "../generated/prisma/client.js";
import { AppError } from "../utils/appError.js";
import type { AuthTokenPayload } from "../utils/jwt.js";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  type PriorityValue,
  type StatusValue,
} from "../utils/ticketLabels.js";
import { getTicketForViewer } from "./ticket.query.service.js";
import { ticketInclude, toPublicTicket, type PublicTicket } from "./ticket.mapper.js";

const NOT_ASSIGNED_MESSAGE = "Only the assigned employee can update this ticket";
const CHANGED_MESSAGE = "This ticket was changed by someone else. Refresh and try again.";

// Finds a ticket the person is allowed to change.
// Admin: any ticket. Employee: only their own assigned ticket.
async function findEditableTicket(actor: AuthTokenPayload, ticketId: number) {
  const where: Prisma.TicketWhereInput =
    actor.role === "ADMIN"
      ? { id: ticketId }
      : { id: ticketId, OR: [{ assigneeId: actor.userId }, { assigneeId: null }] };

  const ticket = await prisma.ticket.findFirst({
    where,
    select: { id: true, status: true, priority: true, assigneeId: true, resolvedAt: true },
  });

  if (!ticket) {
    throw new AppError(404, "Ticket not found");
  }
  if (actor.role === "EMPLOYEE" && ticket.assigneeId !== actor.userId) {
    throw new AppError(403, NOT_ASSIGNED_MESSAGE);
  }
  return ticket;
}

// Used inside a transaction, so the change is checked again at the last moment.
function lockWhere(actor: AuthTokenPayload, ticketId: number): Prisma.TicketWhereInput {
  return actor.role === "EMPLOYEE"
    ? { id: ticketId, assigneeId: actor.userId }
    : { id: ticketId };
}

export async function claimTicket(
  actor: AuthTokenPayload,
  ticketId: number,
): Promise<PublicTicket> {
  const ticket = await prisma.$transaction(async (tx) => {
    const employee = await tx.user.findUnique({
      where: { id: actor.userId },
      select: { name: true },
    });
    if (!employee) {
      throw new AppError(401, "Invalid or expired token");
    }

    // Only succeeds if nobody has taken the ticket yet.
    const claimed = await tx.ticket.updateMany({
      where: { id: ticketId, assigneeId: null, status: { not: "CLOSED" } },
      data: { assigneeId: actor.userId },
    });

    if (claimed.count === 0) {
      const current = await tx.ticket.findUnique({
        where: { id: ticketId },
        select: { status: true },
      });
      if (!current) {
        throw new AppError(404, "Ticket not found");
      }
      if (current.status === "CLOSED") {
        throw new AppError(409, "Closed tickets cannot be claimed");
      }
      throw new AppError(409, "This ticket has already been assigned");
    }

    await tx.ticketActivity.create({
      data: {
        ticketId,
        actorId: actor.userId,
        type: "ASSIGNED",
        description: `Assigned to ${employee.name}`,
      },
    });

    return tx.ticket.findUniqueOrThrow({ where: { id: ticketId }, include: ticketInclude });
  });

  return toPublicTicket(ticket);
}

export async function changeStatus(
  actor: AuthTokenPayload,
  ticketId: number,
  status: StatusValue,
): Promise<PublicTicket> {
  const current = await findEditableTicket(actor, ticketId);

  // Nothing to change.
  if (current.status === status) {
    return getTicketForViewer(actor, ticketId);
  }

  // Resolved and Closed tickets keep a "resolved" time. Reopening clears it.
  const resolvedAt =
    status === "RESOLVED" || status === "CLOSED" ? (current.resolvedAt ?? new Date()) : null;

  const ticket = await prisma.$transaction(async (tx) => {
    const result = await tx.ticket.updateMany({
      where: lockWhere(actor, ticketId),
      data: { status, resolvedAt },
    });
    if (result.count === 0) {
      throw new AppError(409, CHANGED_MESSAGE);
    }

    await tx.ticketActivity.create({
      data: {
        ticketId,
        actorId: actor.userId,
        type: "STATUS_CHANGED",
        description: `Status changed to ${STATUS_LABELS[status]}`,
      },
    });

    return tx.ticket.findUniqueOrThrow({ where: { id: ticketId }, include: ticketInclude });
  });

  return toPublicTicket(ticket);
}

export async function changePriority(
  actor: AuthTokenPayload,
  ticketId: number,
  priority: PriorityValue,
): Promise<PublicTicket> {
  const current = await findEditableTicket(actor, ticketId);

  if (current.priority === priority) {
    return getTicketForViewer(actor, ticketId);
  }

  const ticket = await prisma.$transaction(async (tx) => {
    const result = await tx.ticket.updateMany({
      where: lockWhere(actor, ticketId),
      data: { priority },
    });
    if (result.count === 0) {
      throw new AppError(409, CHANGED_MESSAGE);
    }

    await tx.ticketActivity.create({
      data: {
        ticketId,
        actorId: actor.userId,
        type: "PRIORITY_CHANGED",
        description: `Priority changed to ${PRIORITY_LABELS[priority]}`,
      },
    });

    return tx.ticket.findUniqueOrThrow({ where: { id: ticketId }, include: ticketInclude });
  });

  return toPublicTicket(ticket);
}

// Admin only. Pass null to unassign.
export async function assignTicket(
  actor: AuthTokenPayload,
  ticketId: number,
  assigneeId: number | null,
): Promise<PublicTicket> {
  const current = await prisma.ticket.findUnique({
    where: { id: ticketId },
    select: { id: true, assigneeId: true },
  });
  if (!current) {
    throw new AppError(404, "Ticket not found");
  }

  let description = "Ticket unassigned";

  if (assigneeId !== null) {
    const assignee = await prisma.user.findFirst({
      where: { id: assigneeId, role: "EMPLOYEE", isActive: true },
      select: { name: true },
    });
    if (!assignee) {
      throw new AppError(400, "The assignee must be an active employee");
    }
    description = `Assigned to ${assignee.name}`;
  }

  if (current.assigneeId === assigneeId) {
    return getTicketForViewer(actor, ticketId);
  }

  const ticket = await prisma.$transaction(async (tx) => {
    await tx.ticket.update({ where: { id: ticketId }, data: { assigneeId } });

    await tx.ticketActivity.create({
      data: {
        ticketId,
        actorId: actor.userId,
        type: "ASSIGNED",
        description,
      },
    });

    return tx.ticket.findUniqueOrThrow({ where: { id: ticketId }, include: ticketInclude });
  });

  return toPublicTicket(ticket);
}