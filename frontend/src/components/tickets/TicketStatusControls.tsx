import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { NativeSelect } from '@/components/common/NativeSelect'
import { PriorityBadge } from '@/components/common/TicketBadges'
import { Label } from '@/components/ui/label'
import {
  useUpdateTicketPriority,
  useUpdateTicketStatus,
} from '@/hooks/useTickets'
import type { Ticket, TicketPriority, TicketStatus } from '@/types/ticket'
import { EMPLOYEE_CAN_UPDATE_PRIORITY } from '@/utils/permissions'
import {
  PRIORITY_LABELS,
  PRIORITY_OPTIONS,
  STATUS_LABELS,
  STATUS_OPTIONS,
} from '@/utils/ticketMeta'

interface TicketStatusControlsProps {
  ticket: Ticket
}

export function TicketStatusControls({ ticket }: TicketStatusControlsProps) {
  const statusMutation = useUpdateTicketStatus(ticket.id)
  const priorityMutation = useUpdateTicketPriority(ticket.id)
  const busy = statusMutation.isPending || priorityMutation.isPending

  const handleStatusChange = (next: TicketStatus) => {
    if (next === ticket.status) return
    statusMutation.mutate(next, {
      onSuccess: () => toast.success(`Status changed to ${STATUS_LABELS[next]}`),
      onError: (error) => toast.error(error.message),
    })
  }

  const handlePriorityChange = (next: TicketPriority) => {
    if (next === ticket.priority) return
    priorityMutation.mutate(next, {
      onSuccess: () =>
        toast.success(`Priority changed to ${PRIORITY_LABELS[next]}`),
      onError: (error) => toast.error(error.message),
    })
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="ticket-status">Status</Label>
        <NativeSelect
          id="ticket-status"
          className="w-full"
          value={ticket.status}
          disabled={busy}
          onChange={(event) =>
            handleStatusChange(event.target.value as TicketStatus)
          }
        >
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </NativeSelect>
      </div>

      <div className="space-y-2">
        <Label htmlFor="ticket-priority">Priority</Label>
        {EMPLOYEE_CAN_UPDATE_PRIORITY ? (
          <NativeSelect
            id="ticket-priority"
            className="w-full"
            value={ticket.priority}
            disabled={busy}
            onChange={(event) =>
              handlePriorityChange(event.target.value as TicketPriority)
            }
          >
            {PRIORITY_OPTIONS.map((priority) => (
              <option key={priority} value={priority}>
                {PRIORITY_LABELS[priority]}
              </option>
            ))}
          </NativeSelect>
        ) : (
          <div className="space-y-1">
            <PriorityBadge priority={ticket.priority} />
            <p className="text-xs text-muted-foreground">
              You do not have permission to change the priority.
            </p>
          </div>
        )}
      </div>

      {busy && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="size-3 animate-spin" />
          Saving...
        </p>
      )}
    </div>
  )
}