import { CircleDot, ClipboardList, Clock, Inbox } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { PriorityBadge, StatusBadge } from '@/components/common/TicketBadges'
import { WorkloadOverview } from '@/components/employee/WorkloadOverview'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAssignedTickets, useAvailableTickets } from '@/hooks/useTickets'
import { useAuthStore } from '@/store/authStore'
import { sortByUrgency, summarizeWorkload } from '@/utils/employeeStats'

export default function EmployeeDashboardPage() {
  const user = useAuthStore((state) => state.user)
  const assignedQuery = useAssignedTickets()
  const availableQuery = useAvailableTickets()

  const tickets = assignedQuery.data ?? []
  const summary = summarizeWorkload(tickets)
  const activeTickets = sortByUrgency(
    tickets.filter(
      (ticket) => ticket.status === 'OPEN' || ticket.status === 'PENDING',
    ),
  ).slice(0, 5)
  const firstName = user?.name.split(' ')[0] ?? ''

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${firstName}`}
        description="Here is your current workload."
        actions={
          <Button render={<Link to="/employee/available-tickets" />}>
            <Inbox className="size-4" />
            Pick up a ticket
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Assigned to me" value={summary.total} icon={ClipboardList} isLoading={assignedQuery.isPending} />
        <StatCard label="Open" value={summary.byStatus.OPEN} icon={CircleDot} hint="Needs action" isLoading={assignedQuery.isPending} />
        <StatCard label="Pending" value={summary.byStatus.PENDING} icon={Clock} isLoading={assignedQuery.isPending} />
        <StatCard
          label="Available to pick up"
          value={availableQuery.data?.length ?? 0}
          icon={Inbox}
          isLoading={availableQuery.isPending}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>My active tickets</CardTitle>
            <CardDescription>Open and pending, most urgent first.</CardDescription>
          </CardHeader>
          <CardContent>
            {assignedQuery.isPending && (
              <div className="space-y-3">
                {[0, 1, 2].map((item) => (
                  <Skeleton key={item} className="h-14 w-full" />
                ))}
              </div>
            )}

            {assignedQuery.isError && (
              <ErrorState onRetry={() => assignedQuery.refetch()} />
            )}

            {!assignedQuery.isPending &&
              !assignedQuery.isError &&
              activeTickets.length === 0 && (
                <EmptyState
                  title="Nothing active"
                  description="You have no open or pending tickets. Pick one up from the available list."
                />
              )}

            {activeTickets.length > 0 && (
              <ul className="divide-y">
                {activeTickets.map((ticket) => (
                  <li key={ticket.id}>
                    <Link
                      to={`/employee/my-tickets/${ticket.id}`}
                      className="flex items-center justify-between gap-3 py-3 hover:bg-muted/40"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {ticket.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {ticket.id} · {ticket.customer.name}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <PriorityBadge priority={ticket.priority} />
                        <StatusBadge status={ticket.status} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <WorkloadOverview summary={summary} isLoading={assignedQuery.isPending} />
      </div>
    </div>
  )
}