import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { AdminTicketControls } from '@/components/admin/AdminTicketControls'
import { AssignTicketDialog } from '@/components/admin/AssignTicketDialog'
import { ErrorState } from '@/components/common/ErrorState'
import { PriorityBadge, StatusBadge } from '@/components/common/TicketBadges'
import { TicketConversation } from '@/components/tickets/TicketConversation'
import { TicketTimeline } from '@/components/tickets/TicketTimeline'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAdminTicket, useAssignTicket } from '@/hooks/useAdminTickets'
import { useTicketActivities } from '@/hooks/useTickets'
import { useEmployees } from '@/hooks/useUsers'
import type { UserSummary } from '@/types/user'
import { formatDateTime } from '@/utils/format'

function BackLink() {
  return (
    <Link
      to="/admin/tickets"
      className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
    >
      <ArrowLeft className="size-4" />
      Back to tickets
    </Link>
  )
}

export default function AdminTicketDetailsPage() {
  const { ticketId } = useParams<{ ticketId: string }>()
  const ticketQuery = useAdminTicket(ticketId)
  const activitiesQuery = useTicketActivities(ticketId)
  const employeesQuery = useEmployees()
  const assign = useAssignTicket()
  const [assignOpen, setAssignOpen] = useState(false)

  if (ticketQuery.isPending) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-10 w-2/3" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-64 lg:col-span-2" />
          <Skeleton className="h-64" />
        </div>
      </div>
    )
  }

  if (ticketQuery.isError) {
    return (
      <div className="space-y-6">
        <BackLink />
        <Card>
          <ErrorState
            title="Could not open this ticket"
            message={ticketQuery.error.message}
            onRetry={() => ticketQuery.refetch()}
          />
        </Card>
      </div>
    )
  }

  const ticket = ticketQuery.data

  const handleAssign = (assignee: UserSummary | null) => {
    assign.mutate(
      { ticketId: ticket.id, assignee },
      {
        onSuccess: () => {
          toast.success(
            assignee
              ? `${ticket.id} assigned to ${assignee.name}`
              : `${ticket.id} is now unassigned`,
          )
          setAssignOpen(false)
        },
        onError: (error) => toast.error(error.message),
      },
    )
  }

  return (
    <div className="space-y-6">
      <BackLink />

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">{ticket.id}</span>
          <StatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
        </div>
        <h1 className="text-2xl font-semibold">{ticket.title}</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm">{ticket.description}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Conversation</CardTitle>
            </CardHeader>
            <CardContent>
              <TicketConversation
                ticketId={ticket.id}
                readOnly={ticket.status === 'CLOSED'}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Manage ticket</CardTitle>
            </CardHeader>
            <CardContent>
              <AdminTicketControls
                ticket={ticket}
                onChangeAssignee={() => setAssignOpen(true)}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Customer</dt>
                  <dd className="font-medium">{ticket.customer.name}</dd>
                  <dd className="text-xs text-muted-foreground">
                    {ticket.customer.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Category</dt>
                  <dd className="font-medium">{ticket.category.name}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Assigned to</dt>
                  <dd className="font-medium">
                    {ticket.assignee?.name ?? 'Unassigned'}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Created</dt>
                  <dd className="font-medium">{formatDateTime(ticket.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Last updated</dt>
                  <dd className="font-medium">{formatDateTime(ticket.updatedAt)}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {activitiesQuery.isPending && <Skeleton className="h-24 w-full" />}
              {activitiesQuery.isError && (
                <ErrorState
                  title="Could not load activity"
                  onRetry={() => activitiesQuery.refetch()}
                />
              )}
              {activitiesQuery.data && (
                <TicketTimeline activities={activitiesQuery.data} />
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <AssignTicketDialog
        ticket={assignOpen ? ticket : null}
        employees={employeesQuery.data ?? []}
        isLoadingEmployees={employeesQuery.isPending}
        hasEmployeesError={employeesQuery.isError}
        onRetryEmployees={() => employeesQuery.refetch()}
        isSaving={assign.isPending}
        onSubmit={handleAssign}
        onClose={() => setAssignOpen(false)}
      />
    </div>
  )
}