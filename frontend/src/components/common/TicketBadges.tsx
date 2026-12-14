import { cn } from '@/lib/utils'
import type { TicketPriority, TicketStatus } from '@/types/ticket'
import {
  PRIORITY_LABELS,
  PRIORITY_STYLES,
  STATUS_LABELS,
  STATUS_STYLES,
} from '@/utils/ticketMeta'

const baseClass =
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap'

export function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span className={cn(baseClass, STATUS_STYLES[status])}>
      <span className="size-1.5 rounded-full bg-current" />
      {STATUS_LABELS[status]}
    </span>
  )
}

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return (
    <span className={cn(baseClass, PRIORITY_STYLES[priority])}>
      {PRIORITY_LABELS[priority]}
    </span>
  )
}
