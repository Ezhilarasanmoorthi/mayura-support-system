import { prisma } from "../config/prisma.js";
import type { AuthTokenPayload } from "../utils/jwt.js";
import { STATUS_LABELS } from "../utils/ticketLabels.js";

interface NewNotification {
  userId: number;
  title: string;
  message: string;
  link: string;
}

// The page address of a ticket for each kind of person (same as your React routes).
const links = {
  customer: (ticketId: number) => `/customer/tickets/${ticketId}`,
  admin: (ticketId: number) => `/admin/tickets/${ticketId}`,
  employeeMine: (ticketId: number) => `/employee/my-tickets/${ticketId}`,
  employeeAvailable: (ticketId: number) => `/employee/available-tickets/${ticketId}`,
};

async function saveNotifications(items: NewNotification[]): Promise<void> {
  if (items.length === 0) {
    return;
  }
  await prisma.notification.createMany({ data: items });
}

// A notification problem must never break the real action (create, assign, comment...).
async function safely(task: () => Promise<void>): Promise<void> {
  try {
    await task();
  } catch (error) {
    console.error("Could not save notifications:", error);
  }
}

async function activeUserIds(role: "ADMIN" | "EMPLOYEE"): Promise<number[]> {
  const rows = await prisma.user.findMany({
    where: { role, isActive: true },
    select: { id: true },
  });
  return rows.map((row) => row.id);
}

async function loadTicket(ticketId: number) {
  return prisma.ticket.findUnique({
    where: { id: ticketId },
    select: {
      id: true,
      title: true,
      status: true,
      priority: true,
      customerId: true,
      assigneeId: true,
    },
  });
}

// Used by the controllers to find out whether a change really happened.
export async function getTicketSnapshot(
  ticketId: number,
): Promise<{ status: string; assigneeId: number | null } | null> {
  return prisma.ticket.findUnique({
    where: { id: ticketId },
    select: { status: true, assigneeId: true },
  });
}

export async function notifyTicketCreated(ticketId: number): Promise<void> {
  await safely(async () => {
    const ticket = await loadTicket(ticketId);
    if (!ticket) {
      return;
    }

    const items: NewNotification[] = [
      {
        userId: ticket.customerId,
        title: "Ticket received",
        message: `We received "${ticket.title}".`,
        link: links.customer(ticket.id),
      },
    ];

    for (const adminId of await activeUserIds("ADMIN")) {
      items.push({
        userId: adminId,
        title: "New ticket created",
        message: `A customer opened "${ticket.title}".`,
        link: links.admin(ticket.id),
      });
    }

    if (ticket.priority === "URGENT") {
      for (const employeeId of await activeUserIds("EMPLOYEE")) {
        items.push({
          userId: employeeId,
          title: "Urgent ticket waiting",
          message: `"${ticket.title}" is urgent and has no assignee yet.`,
          link: links.employeeAvailable(ticket.id),
        });
      }
    }

    await saveNotifications(items);
  });
}

// Tells the assigned employee, unless they assigned the ticket to themselves.
export async function notifyTicketAssigned(ticketId: number, actorId: number): Promise<void> {
  await safely(async () => {
    const ticket = await loadTicket(ticketId);
    if (!ticket || ticket.assigneeId === null || ticket.assigneeId === actorId) {
      return;
    }

    await saveNotifications([
      {
        userId: ticket.assigneeId,
        title: "Ticket assigned to you",
        message: `"${ticket.title}" is now assigned to you.`,
        link: links.employeeMine(ticket.id),
      },
    ]);
  });
}

export async function notifyStatusChanged(ticketId: number): Promise<void> {
  await safely(async () => {
    const ticket = await loadTicket(ticketId);
    if (!ticket) {
      return;
    }

    let title = "Ticket status updated";
    let message = `Your ticket "${ticket.title}" is now ${STATUS_LABELS[ticket.status]}.`;
    if (ticket.status === "RESOLVED") {
      title = "Ticket resolved";
      message = `Your ticket "${ticket.title}" was marked as resolved.`;
    } else if (ticket.status === "CLOSED") {
      title = "Ticket closed";
      message = `Your ticket "${ticket.title}" was closed.`;
    }

    await saveNotifications([
      { userId: ticket.customerId, title, message, link: links.customer(ticket.id) },
    ]);
  });
}

export async function notifyCommentAdded(
  ticketId: number,
  actor: AuthTokenPayload,
): Promise<void> {
  await safely(async () => {
    const ticket = await loadTicket(ticketId);
    if (!ticket) {
      return;
    }

    const items: NewNotification[] = [];

    if (actor.role === "CUSTOMER") {
      // The assigned employee, or all admins when nobody is assigned yet.
      const recipients =
        ticket.assigneeId !== null
          ? [{ id: ticket.assigneeId, link: links.employeeMine(ticket.id) }]
          : (await activeUserIds("ADMIN")).map((id) => ({
              id,
              link: links.admin(ticket.id),
            }));

      for (const recipient of recipients) {
        if (recipient.id !== actor.userId) {
          items.push({
            userId: recipient.id,
            title: "New message from a customer",
            message: `A customer replied on "${ticket.title}".`,
            link: recipient.link,
          });
        }
      }
    } else if (ticket.customerId !== actor.userId) {
      items.push({
        userId: ticket.customerId,
        title: "New reply",
        message: `Support replied on "${ticket.title}".`,
        link: links.customer(ticket.id),
      });
    }

    await saveNotifications(items);
  });
}