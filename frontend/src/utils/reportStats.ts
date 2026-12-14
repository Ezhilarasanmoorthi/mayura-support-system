import type { Ticket } from '@/types/ticket'
import type { ManagedUser } from '@/types/user'
import { summarizeWorkload } from '@/utils/employeeStats'
import { formatShortDate } from '@/utils/format'
import { DAY_MS, startOfDay } from '@/utils/reportRange'

export type TrendPoint = {
  label: string
  created: number
  resolved: number
}

// Daily buckets up to 31 days, weekly buckets beyond that. "Resolved" uses the
// ticket's last update time as an estimate, because no resolution date exists yet.
export function buildTrend(tickets: Ticket[], rangeDays: number): TrendPoint[] {
  const bucketDays = rangeDays <= 31 ? 1 : 7
  const bucketCount = Math.ceil(rangeDays / bucketDays)
  const windowStart = startOfDay(Date.now()) - (rangeDays - 1) * DAY_MS

  const points: TrendPoint[] = Array.from(
    { length: bucketCount },
    (_, index) => ({
      label: formatShortDate(windowStart + index * bucketDays * DAY_MS),
      created: 0,
      resolved: 0,
    }),
  )

  const bucketOf = (iso: string): number => {
    const dayIndex = Math.round(
      (startOfDay(new Date(iso).getTime()) - windowStart) / DAY_MS,
    )
    return Math.floor(dayIndex / bucketDays)
  }

  for (const ticket of tickets) {
    const createdBucket = bucketOf(ticket.createdAt)
    if (createdBucket >= 0 && createdBucket < bucketCount) {
      points[createdBucket].created += 1
    }

    if (ticket.status === 'RESOLVED' || ticket.status === 'CLOSED') {
      const resolvedBucket = bucketOf(ticket.updatedAt)
      if (resolvedBucket >= 0 && resolvedBucket < bucketCount) {
        points[resolvedBucket].resolved += 1
      }
    }
  }

  return points
}

export type CountItem = {
  key: string
  label: string
  value: number
}

export function countByCategory(tickets: Ticket[]): CountItem[] {
  const counts = new Map<string, CountItem>()

  for (const ticket of tickets) {
    const existing = counts.get(ticket.category.id)
    if (existing) {
      existing.value += 1
    } else {
      counts.set(ticket.category.id, {
        key: ticket.category.id,
        label: ticket.category.name,
        value: 1,
      })
    }
  }

  return [...counts.values()].sort((a, b) => b.value - a.value)
}

export type EmployeePerformance = {
  id: string
  name: string
  isActive: boolean
  assigned: number
  activeTickets: number
  resolved: number
  resolutionRate: number
  avgResolutionHours: number | null
}

export function buildEmployeePerformance(
  tickets: Ticket[],
  employees: ManagedUser[],
): EmployeePerformance[] {
  return employees
    .map((employee) => {
      const mine = tickets.filter(
        (ticket) => ticket.assignee?.id === employee.id,
      )
      const summary = summarizeWorkload(mine)

      return {
        id: employee.id,
        name: employee.name,
        isActive: employee.active,
        assigned: summary.total,
        activeTickets: summary.activeCount,
        resolved: summary.resolvedCount,
        resolutionRate: summary.resolutionRate,
        avgResolutionHours: summary.avgResolutionHours,
      }
    })
    .sort((a, b) => b.assigned - a.assigned)
}