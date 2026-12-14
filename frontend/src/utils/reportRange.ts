import type { Ticket } from '@/types/ticket'

export type ReportRange = '7' | '30' | '90' | 'ALL'

export const REPORT_RANGES: ReportRange[] = ['7', '30', '90', 'ALL']
export const CHATBOT_RANGES: ReportRange[] = ['7', '30', '90']

export const RANGE_LABELS: Record<ReportRange, string> = {
  '7': 'Last 7 days',
  '30': 'Last 30 days',
  '90': 'Last 90 days',
  ALL: 'All time',
}

export const DAY_MS = 86_400_000

export function startOfDay(timestamp: number): number {
  const date = new Date(timestamp)
  date.setHours(0, 0, 0, 0)
  return date.getTime()
}

// Number of days the trend chart should cover. "All time" spans from the
// oldest ticket to today, limited to 7..365 days so the chart stays readable.
export function resolveRangeDays(
  range: ReportRange,
  tickets: Ticket[],
): number {
  if (range !== 'ALL') return Number(range)
  if (tickets.length === 0) return 7

  const earliest = tickets.reduce(
    (min, ticket) => Math.min(min, new Date(ticket.createdAt).getTime()),
    Number.POSITIVE_INFINITY,
  )
  const days =
    Math.round((startOfDay(Date.now()) - startOfDay(earliest)) / DAY_MS) + 1
  return Math.min(365, Math.max(7, days))
}

// Keeps tickets created inside the selected range ("All time" keeps everything).
export function filterTicketsByRange(
  tickets: Ticket[],
  range: ReportRange,
): Ticket[] {
  if (range === 'ALL') return tickets
  const cutoff = startOfDay(Date.now()) - (Number(range) - 1) * DAY_MS
  return tickets.filter(
    (ticket) => new Date(ticket.createdAt).getTime() >= cutoff,
  )
}