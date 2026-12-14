import {
  Bot,
  CircleCheck,
  CircleDot,
  CirclePlus,
  Clock,
  Ticket as TicketIcon,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { StatusBadge } from '@/components/common/TicketBadges'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useCustomerTickets } from '@/hooks/useTickets'
import { useAuthStore } from '@/store/authStore'
import type { TicketStatus } from '@/types/ticket'
import { formatRelativeTime } from '@/utils/format'

export default function CustomerDashboardPage() {
  const user = useAuthStore((state) => state.user)
  const { data, isPending, isError, refetch } = useCustomerTickets()

  const tickets = data ?? []
  const count = (status: TicketStatus) =>
    tickets.filter((ticket) => ticket.status === status).length
  const recent = tickets.slice(0, 5)
  const firstName = user?.name.split(' ')[0] ?? ''

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${firstName}`}
        description="Here is an overview of your support tickets."
        actions={
          <Button render={<Link to="/customer/tickets/new" />}>
            <CirclePlus className="size-4" />
            Create ticket
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total tickets" value={tickets.length} icon={TicketIcon} isLoading={isPending} />
        <StatCard label="Open" value={count('OPEN')} icon={CircleDot} isLoading={isPending} />
        <StatCard label="Pending" value={count('PENDING')} icon={Clock} isLoading={isPending} />
        <StatCard
          label="Resolved & closed"
          value={count('RESOLVED') + count('CLOSED')}
          icon={CircleCheck}
          isLoading={isPending}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent tickets</CardTitle>
            <CardDescription>Your latest activity.</CardDescription>
          </CardHeader>
          <CardContent>
            {isPending && (
              <div className="space-y-3">
                {[0, 1, 2].map((item) => (
                  <Skeleton key={item} className="h-14 w-full" />
                ))}
              </div>
            )}

            {isError && <ErrorState onRetry={() => refetch()} />}

            {!isPending && !isError && recent.length === 0 && (
              <EmptyState
                title="No tickets yet"
                description="Create a ticket when you need help from our team."
                action={
                  <Button render={<Link to="/customer/tickets/new" />}>
                    Create ticket
                  </Button>
                }
              />
            )}

            {recent.length > 0 && (
              <ul className="divide-y">
                {recent.map((ticket) => (
                  <li key={ticket.id}>
                    <Link
                      to={`/customer/tickets/${ticket.id}`}
                      className="flex items-center justify-between gap-3 py-3 hover:bg-muted/40"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {ticket.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {ticket.id} · updated{' '}
                          {formatRelativeTime(ticket.updatedAt)}
                        </p>
                      </div>
                      <StatusBadge status={ticket.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Need quick help?</CardTitle>
            <CardDescription>
              Try the AI assistant to troubleshoot common problems before
              raising a ticket.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" render={<Link to="/customer/assistant" />}>
              <Bot className="size-4" />
              Open AI assistant
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}