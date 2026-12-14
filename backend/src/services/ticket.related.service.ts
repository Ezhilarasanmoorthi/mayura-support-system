import { prisma } from "../config/prisma.js";
import type { AuthTokenPayload } from "../utils/jwt.js";
import { ticketInclude, toPublicTicket, type PublicTicket } from "./ticket.mapper.js";
import { getTicketForViewer } from "./ticket.query.service.js";

// The other tickets of the same customer, newest first (maximum 50).
export async function listCustomerOtherTickets(
  viewer: AuthTokenPayload,
  ticketId: number,
): Promise<PublicTicket[]> {
  // 404 if the person is not allowed to see this ticket.
  const ticket = await getTicketForViewer(viewer, ticketId);

  const rows = await prisma.ticket.findMany({
    where: { customerId: Number(ticket.customer.id), id: { not: ticketId } },
    include: ticketInclude,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 50,
  });

  return rows.map(toPublicTicket);
}