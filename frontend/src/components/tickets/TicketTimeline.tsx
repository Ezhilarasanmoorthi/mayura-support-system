import {
  CirclePlus,
  Flag,
  MessageSquare,
  RefreshCw,
  UserCheck,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { TicketActivity, TicketActivityType } from '@/types/ticket'
import { formatDateTime } from '@/utils/format'

const ACTIVITY_ICONS: Record<TicketActivityType, LucideIcon> = {
  CREATED: CirclePlus,
  STATUS_CHANGED: RefreshCw,
  PRIORITY_CHANGED: Flag,
  ASSIGNED: UserCheck,
  COMMENTED: MessageSquare,
}

interface TicketTimelineProps {
  activities: TicketActivity[]
}

export function TicketTimeline({ activities }: TicketTimelineProps) {
  if (activities.length === 0) {
    return <p className="text-sm text-muted-foreground">No activity yet.</p>
  }

  return (
    <ol className="space-y-5">
      {activities.map((activity, index) => {
        const Icon = ACTIVITY_ICONS[activity.type]
        const isLast = index === activities.length - 1

        return (
          <li key={activity.id} className="relative flex gap-3">
            {!isLast && (
              <span
                aria-hidden="true"
                className="absolute -bottom-5 left-4 top-8 w-px bg-border"
              />
            )}
            <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 space-y-0.5 pt-1">
              <p className="text-sm font-medium">{activity.description}</p>
              <p className="text-xs text-muted-foreground">
                {activity.actor.name} · {formatDateTime(activity.createdAt)}
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}