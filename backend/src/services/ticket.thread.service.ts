import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/appError.js";
import type { AuthTokenPayload, Role } from "../utils/jwt.js";
import { getTicketForViewer } from "./ticket.query.service.js";

// Only safe, small user fields are loaded (no password data).
const userSelect = { id: true, name: true, email: true } as const;

interface UserSummary {
  id: string;
  name: string;
  email: string;
}

export interface PublicComment {
  id: string;
  ticketId: string;
  author: UserSummary;
  authorRole: Role;
  message: string;
  createdAt: string;
}

export interface PublicActivity {
  id: string;
  ticketId: string;
  type: "CREATED" | "STATUS_CHANGED" | "PRIORITY_CHANGED" | "ASSIGNED" | "COMMENTED";
  description: string;
  actor: UserSummary;
  createdAt: string;
}

function toSummary(user: { id: number; name: string; email: string }): UserSummary {
  return { id: String(user.id), name: user.name, email: user.email };
}

function toPublicComment(comment: {
  id: number;
  ticketId: number;
  authorRole: Role;
  message: string;
  createdAt: Date;
  author: { id: number; name: string; email: string };
}): PublicComment {
  return {
    id: String(comment.id),
    ticketId: String(comment.ticketId),
    author: toSummary(comment.author),
    authorRole: comment.authorRole,
    message: comment.message,
    createdAt: comment.createdAt.toISOString(),
  };
}

// Comments, oldest first. Anyone who can see the ticket can read them.
export async function listComments(
  viewer: AuthTokenPayload,
  ticketId: number,
): Promise<PublicComment[]> {
  await getTicketForViewer(viewer, ticketId); // 404 if the ticket is not visible

  const rows = await prisma.ticketComment.findMany({
    where: { ticketId },
    include: { author: { select: userSelect } },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });

  return rows.map(toPublicComment);
}

// History, newest first. Anyone who can see the ticket can read it.
export async function listActivities(
  viewer: AuthTokenPayload,
  ticketId: number,
): Promise<PublicActivity[]> {
  await getTicketForViewer(viewer, ticketId); // 404 if the ticket is not visible

  const rows = await prisma.ticketActivity.findMany({
    where: { ticketId },
    include: { actor: { select: userSelect } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });

  return rows.map((row) => ({
    id: String(row.id),
    ticketId: String(row.ticketId),
    type: row.type,
    description: row.description,
    actor: toSummary(row.actor),
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function addComment(
  actor: AuthTokenPayload,
  ticketId: number,
  message: string,
): Promise<PublicComment> {
  // Also proves the person is allowed to see this ticket (404 if not).
  const ticket = await getTicketForViewer(actor, ticketId);

  if (actor.role !== "ADMIN" && ticket.status === "CLOSED") {
    throw new AppError(409, "This ticket is closed and cannot receive new comments");
  }
  if (actor.role === "EMPLOYEE" && ticket.assignee?.id !== String(actor.userId)) {
    throw new AppError(403, "Only the assigned employee can comment on this ticket");
  }

  // The comment, the history row and the "updated" time are saved together.
  const created = await prisma.$transaction(async (tx) => {
    const comment = await tx.ticketComment.create({
      data: {
        ticketId,
        authorId: actor.userId,
        authorRole: actor.role,
        message,
      },
      include: { author: { select: userSelect } },
    });

    await tx.ticketActivity.create({
      data: {
        ticketId,
        actorId: actor.userId,
        type: "COMMENTED",
        description: "Added a comment",
      },
    });

    await tx.ticket.update({
      where: { id: ticketId },
      data: { updatedAt: new Date() },
    });

    return comment;
  });

  return toPublicComment(created);
}