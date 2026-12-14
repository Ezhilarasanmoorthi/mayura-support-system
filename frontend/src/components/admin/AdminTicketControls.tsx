import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { NativeSelect } from '@/components/common/NativeSelect'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  useAdminUpdatePriority,
  useAdminUpdateStatus,
} from '@/hooks/useAdminTickets'
import type { Ticket, TicketPriority, TicketStatus } from '@/types/ticket'
import {
  PRIORITY_LABELS,
  PRIORITY_OPTIONS,
  STATUS_LABELS,
  STATUS_OPTIONS,
} from '@/utils/ticketMeta'

interface AdminTicketControlsProps {
  ticket: Ticket
  onChangeAssignee: () => void
}

export function AdminTicketControls({
  ticket,
  onChangeAssignee,
}: AdminTicketControlsProps) {
  const statusMutation = useAdminUpdateStatus(ticket.id)
  const priorityMutation = useAdminUpdatePriority(ticket.id)
  const [confirmClose, setConfirmClose] = useState(false)
  const busy = statusMutation.isPending || priorityMutation.isPending

  const applyStatus = (next: TicketStatus) => {
    statusMutation.mutate(next, {
      onSuccess: () => toast.success(`Status changed to ${STATUS_LABELS[next]}`),
      onError: (error) => toast.error(error.message),
      onSettled: () => setConfirmClose(false),
    })
  }

  const handleStatusChange = (next: TicketStatus) => {
    if (next === ticket.status) return
    if (next === 'CLOSED') {
      setConfirmClose(true)
      return
    }
    applyStatus(next)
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
        <Label htmlFor="admin-ticket-status">Status</Label>
        <NativeSelect
          id="admin-ticket-status"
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
        <Label htmlFor="admin-ticket-priority">Priority</Label>
        <NativeSelect
          id="admin-ticket-priority"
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
      </div>

      <div className="space-y-2">
        <span className="text-sm font-medium">Assignee</span>
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate text-sm">
            {ticket.assignee?.name ?? (
              <span className="text-muted-foreground">Unassigned</span>
            )}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={onChangeAssignee}
            disabled={busy}
          >
            {ticket.assignee ? 'Reassign' : 'Assign'}
          </Button>
        </div>
      </div>

      {busy && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="size-3 animate-spin" />
          Saving...
        </p>
      )}

      <ConfirmDialog
        open={confirmClose}
        title="Close this ticket?"
        description="The customer will no longer be able to send messages on a closed ticket."
        confirmLabel="Close ticket"
        destructive
        isLoading={statusMutation.isPending}
        onCancel={() => setConfirmClose(false)}
        onConfirm={() => applyStatus('CLOSED')}
      />
    </div>
  )
}