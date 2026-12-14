import type { Ticket, TicketPriority, TicketStatus } from '@/types/ticket'
import { PRIORITY_OPTIONS } from '@/utils/ticketMeta'

export interface WorkloadSummary {
  total: number
  byStatus: Record<TicketStatus, number>
  byPriority: Record<TicketPriority, number>
  activeCount: number
  resolvedCount: number
  resolutionRate: number
  avgResolutionHours: number | null
}

// Computed on the frontend from the ticket list. The "time to resolve" figure
// is an estimate (created to last update) and is only meaningful with mock data.
export function summarizeWorkload(tickets: Ticket[]): WorkloadSummary {
  const byStatus: Record<TicketStatus, number> = {
    OPEN: 0,
    PENDING: 0,
    RESOLVED: 0,
    CLOSED: 0,
  }
  const byPriority: Record<TicketPriority, number> = {
    LOW: 0,
    MEDIUM: 0,
    HIGH: 0,
    URGENT: 0,
  }

  let resolvedCount = 0
  let resolvedMs = 0

  for (const ticket of tickets) {
    byStatus[ticket.status] += 1
    byPriority[ticket.priority] += 1

    if (ticket.status === 'RESOLVED' || ticket.status === 'CLOSED') {
      resolvedCount += 1
      resolvedMs +=
        new Date(ticket.updatedAt).getTime() -
        new Date(ticket.createdAt).getTime()
    }
  }

  const total = tickets.length

  return {
    total,
    byStatus,
    byPriority,
    activeCount: byStatus.OPEN + byStatus.PENDING,
    resolvedCount,
    resolutionRate: total > 0 ? Math.round((resolvedCount / total) * 100) : 0,
    avgResolutionHours:
      resolvedCount > 0 ? resolvedMs / resolvedCount / 3_600_000 : null,
  }
}

export function formatDuration(hours: number): string {
  if (hours < 24) return `${Math.round(hours)} h`
  return `${(hours / 24).toFixed(1)} days`
}

// Most urgent first.
export function sortByUrgency(tickets: Ticket[]): Ticket[] {
  return [...tickets].sort(
    (a, b) =>
      PRIORITY_OPTIONS.indexOf(b.priority) -
      PRIORITY_OPTIONS.indexOf(a.priority),
  )
}