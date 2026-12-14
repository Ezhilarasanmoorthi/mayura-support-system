import { prisma } from "../config/prisma.js";
import type { Prisma } from "../generated/prisma/client.js";
import { AppError } from "../utils/appError.js";
import type { CreateTicketInput } from "../validators/ticket.validators.js";
import { ticketInclude, toPublicTicket, type PublicTicket } from "./ticket.mapper.js";

// Makes the next ticket number, for example MAY-2026-000001.
// It runs inside the same transaction as the ticket, so two people creating
// tickets at the same moment can never get the same number.
async function nextTicketNumber(tx: Prisma.TransactionClient): Promise<string> {
  const year = new Date().getFullYear();

  // Make sure this year has a counter row (does nothing if it already exists).
  await tx.ticketCounter.createMany({
    data: [{ year, lastNumber: 0 }],
    skipDuplicates: true,
  });

  // Add 1. The row is locked until the transaction ends.
  const counter = await tx.ticketCounter.update({
    where: { year },
    data: { lastNumber: { increment: 1 } },
  });

  return `MAY-${year}-${String(counter.lastNumber).padStart(6, "0")}`;
}

export async function createTicket(
  customerId: number,
  input: CreateTicketInput,
): Promise<PublicTicket> {
  const category = await prisma.category.findUnique({
    where: { id: input.categoryId },
    select: { id: true },
  });
  if (!category) {
    throw new AppError(400, "Selected category does not exist");
  }

  // Ticket, ticket number and first history entry are saved together.
  // If any step fails, nothing is saved.
  const ticket = await prisma.$transaction(async (tx) => {
    const ticketNumber = await nextTicketNumber(tx);

    const created = await tx.ticket.create({
      data: {
        ticketNumber,
        title: input.title,
        description: input.description,
        priority: input.priority,
        categoryId: input.categoryId,
        customerId,
      },
      include: ticketInclude,
    });

    await tx.ticketActivity.create({
      data: {
        ticketId: created.id,
        actorId: customerId,
        type: "CREATED",
        description: "Ticket created",
      },
    });

    return created;
  });

  return toPublicTicket(ticket);
}