import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { ErrorState } from '@/components/common/ErrorState'
import { PriorityBadge, StatusBadge } from '@/components/common/TicketBadges'
import { TicketConversation } from '@/components/tickets/TicketConversation'
import { TicketTimeline } from '@/components/tickets/TicketTimeline'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useTicket, useTicketActivities } from '@/hooks/useTickets'
import { formatDateTime } from '@/utils/format'

function BackLink() {
  return (
    <Link
      to="/customer/tickets"
      className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
    >
      <ArrowLeft className="size-4" />
      Back to my tickets
    </Link>
  )
}

export default function TicketDetailsPage() {
  const { ticketId } = useParams<{ ticketId: string }>()
  const ticketQuery = useTicket(ticketId)
  const activitiesQuery = useTicketActivities(ticketId)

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
        <Button variant="outline" render={<Link to="/customer/tickets" />}>
          View all tickets
        </Button>
      </div>
    )
  }

  const ticket = ticketQuery.data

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
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Category</dt>
                  <dd className="font-medium">{ticket.category.name}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Assigned to</dt>
                  <dd className="font-medium">
                    {ticket.assignee?.name ?? 'Not assigned yet'}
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
    </div>
  )
}