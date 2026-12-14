import { ArrowLeft, Loader2, UserCheck } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ErrorState } from '@/components/common/ErrorState'
import { PriorityBadge, StatusBadge } from '@/components/common/TicketBadges'
import { TicketConversation } from '@/components/tickets/TicketConversation'
import { TicketStatusControls } from '@/components/tickets/TicketStatusControls'
import { TicketTimeline } from '@/components/tickets/TicketTimeline'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  useClaimTicket,
  useCustomerHistory,
  useEmployeeTicket,
  useTicketActivities,
} from '@/hooks/useTickets'
import { useAuthStore } from '@/store/authStore'
import { formatDateTime } from '@/utils/format'

function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
    >
      <ArrowLeft className="size-4" />
      {label}
    </Link>
  )
}

export default function EmployeeTicketDetailsPage() {
  const { ticketId } = useParams<{ ticketId: string }>()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const ticketQuery = useEmployeeTicket(ticketId)
  const activitiesQuery = useTicketActivities(ticketId)
  const historyQuery = useCustomerHistory(
    ticketQuery.data?.customer.id,
    ticketId,
  )
  const claim = useClaimTicket()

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
        <BackLink to="/employee/my-tickets" label="Back to my tickets" />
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
  const isMine = ticket.assignee?.id === user?.id
  const backTo = isMine ? '/employee/my-tickets' : '/employee/available-tickets'
  const backLabel = isMine ? 'Back to my tickets' : 'Back to available tickets'

  const handleClaim = () => {
    claim.mutate(ticket.id, {
      onSuccess: () => {
        toast.success(`${ticket.id} is now assigned to you`)
        navigate(`/employee/my-tickets/${ticket.id}`, { replace: true })
      },
      onError: (error) => toast.error(error.message),
    })
  }

  return (
    <div className="space-y-6">
      <BackLink to={backTo} label={backLabel} />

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
              {isMine ? (
                <TicketConversation
                  ticketId={ticket.id}
                  readOnly={ticket.status === 'CLOSED'}
                />
              ) : (
                <p className="rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">
                  Assign this ticket to yourself to reply to the customer.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{isMine ? 'Manage ticket' : 'Assignment'}</CardTitle>
              {!isMine && (
                <CardDescription>
                  This ticket is not assigned to anyone yet.
                </CardDescription>
              )}
            </CardHeader>
            <CardContent>
              {isMine ? (
                <TicketStatusControls ticket={ticket} />
              ) : (
                <Button
                  className="w-full"
                  onClick={handleClaim}
                  disabled={claim.isPending}
                >
                  {claim.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <UserCheck className="size-4" />
                  )}
                  {claim.isPending ? 'Assigning...' : 'Assign to me'}
                </Button>
              )}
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
              <CardTitle>Customer history</CardTitle>
              <CardDescription>
                Other tickets from {ticket.customer.name}.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {historyQuery.isPending && <Skeleton className="h-16 w-full" />}
              {historyQuery.isError && (
                <p className="text-sm text-destructive">
                  Could not load history.{' '}
                  <button
                    type="button"
                    onClick={() => historyQuery.refetch()}
                    className="underline"
                  >
                    Retry
                  </button>
                </p>
              )}
              {historyQuery.data && historyQuery.data.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No other tickets from this customer.
                </p>
              )}
              {historyQuery.data && historyQuery.data.length > 0 && (
                <ul className="divide-y">
                  {historyQuery.data.slice(0, 5).map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {item.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.id}
                        </p>
                      </div>
                      <StatusBadge status={item.status} />
                    </li>
                  ))}
                </ul>
              )}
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