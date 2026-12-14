import type { TicketPriority, TicketStatus } from '@/types/ticket'

export const STATUS_OPTIONS: TicketStatus[] = [
  'OPEN',
  'PENDING',
  'RESOLVED',
  'CLOSED',
]

export const PRIORITY_OPTIONS: TicketPriority[] = [
  'LOW',
  'MEDIUM',
  'HIGH',
  'URGENT',
]

export const STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: 'Open',
  PENDING: 'Pending',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
}

export const PRIORITY_LABELS: Record<TicketPriority, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  URGENT: 'Urgent',
}

export const STATUS_STYLES: Record<TicketStatus, string> = {
  OPEN: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  PENDING: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  RESOLVED: 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300',
  CLOSED: 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300',
}

export const PRIORITY_STYLES: Record<TicketPriority, string> = {
  LOW: 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300',
  MEDIUM: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
  HIGH: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300',
  URGENT: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
}
export const STATUS_BAR_COLORS: Record<TicketStatus, string> = {
  OPEN: 'bg-blue-500',
  PENDING: 'bg-amber-500',
  RESOLVED: 'bg-green-500',
  CLOSED: 'bg-slate-400',
}

export const PRIORITY_BAR_COLORS: Record<TicketPriority, string> = {
  LOW: 'bg-slate-400',
  MEDIUM: 'bg-indigo-500',
  HIGH: 'bg-orange-500',
  URGENT: 'bg-red-500',
}
export const STATUS_CHART_COLORS: Record<TicketStatus, string> = {
  OPEN: 'var(--chart-1)',
  PENDING: 'var(--chart-3)',
  RESOLVED: 'var(--chart-2)',
  CLOSED: 'var(--muted-foreground)',
}

export const PRIORITY_CHART_COLORS: Record<TicketPriority, string> = {
  LOW: 'var(--muted-foreground)',
  MEDIUM: 'var(--chart-1)',
  HIGH: 'var(--chart-3)',
  URGENT: 'var(--chart-5)',
}