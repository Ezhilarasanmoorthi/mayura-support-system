import type { Ticket, TicketActivity, TicketComment } from '@/types/ticket'
import { STATUS_LABELS } from '@/utils/ticketMeta'

// MOCK DATA: for frontend testing only.
const addHours = (iso: string, hours: number) =>
  new Date(new Date(iso).getTime() + hours * 3_600_000).toISOString()

// Assigned tickets get one reply; unassigned tickets have no messages yet.
export function buildMockComments(tickets: Ticket[]): TicketComment[] {
  return tickets.flatMap((ticket): TicketComment[] => {
    if (!ticket.assignee) return []
    return [
      {
        id: `${ticket.id}-c1`,
        ticketId: ticket.id,
        author: ticket.assignee,
        authorRole: 'EMPLOYEE',
        message:
          'Thanks for reporting this. I am looking into it now and will update you shortly.',
        createdAt: addHours(ticket.createdAt, 2),
      },
    ]
  })
}

export function buildMockActivities(tickets: Ticket[]): TicketActivity[] {
  return tickets.flatMap((ticket): TicketActivity[] => {
    const items: TicketActivity[] = [
      {
        id: `${ticket.id}-a1`,
        ticketId: ticket.id,
        type: 'CREATED',
        description: 'Ticket created',
        actor: ticket.customer,
        createdAt: ticket.createdAt,
      },
    ]

    if (ticket.assignee) {
      items.push({
        id: `${ticket.id}-a2`,
        ticketId: ticket.id,
        type: 'ASSIGNED',
        description: `Assigned to ${ticket.assignee.name}`,
        actor: ticket.assignee,
        createdAt: addHours(ticket.createdAt, 1),
      })

      if (ticket.status !== 'OPEN') {
        items.push({
          id: `${ticket.id}-a3`,
          ticketId: ticket.id,
          type: 'STATUS_CHANGED',
          description: `Status changed to ${STATUS_LABELS[ticket.status]}`,
          actor: ticket.assignee,
          createdAt: ticket.updatedAt,
        })
      }
    }

    return items
  })
}