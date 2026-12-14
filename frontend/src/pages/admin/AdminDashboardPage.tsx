import {
  Briefcase,
  CircleCheck,
  CircleDot,
  Clock,
  Inbox,
  Lock,
  Ticket as TicketIcon,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { DistributionCard } from '@/components/common/DistributionCard'
import type { DistributionRow } from '@/components/common/DistributionCard'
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
import { useAllTickets } from '@/hooks/useAdminTickets'
import { useCustomers, useEmployees } from '@/hooks/useUsers'
import type { TicketStatus } from '@/types/ticket'
import { formatRelativeTime } from '@/utils/format'
import {
  PRIORITY_BAR_COLORS,
  PRIORITY_LABELS,
  PRIORITY_OPTIONS,
  STATUS_BAR_COLORS,
  STATUS_LABELS,
  STATUS_OPTIONS,
} from '@/utils/ticketMeta'

function userCountValue(
  isError: boolean,
  users: unknown[] | undefined,
): number | string {
  if (isError) return '-'
  return users?.length ?? 0
}

export default function AdminDashboardPage() {
  const ticketsQuery = useAllTickets()
  const customersQuery = useCustomers()
  const employeesQuery = useEmployees()

  const tickets = ticketsQuery.data ?? []
  const countStatus = (status: TicketStatus) =>
    tickets.filter((ticket) => ticket.status === status).length
  const awaitingAssignment = tickets.filter(
    (ticket) => ticket.assignee === null && ticket.status !== 'CLOSED',
  ).length
  const recent = tickets.slice(0, 5)

  const statusRows: DistributionRow[] = STATUS_OPTIONS.map((status) => ({
    key: status,
    label: STATUS_LABELS[status],
    value: countStatus(status),
    barClassName: STATUS_BAR_COLORS[status],
  }))

  const priorityRows: DistributionRow[] = PRIORITY_OPTIONS.map((priority) => ({
    key: priority,
    label: PRIORITY_LABELS[priority],
    value: tickets.filter((ticket) => ticket.priority === priority).length,
    barClassName: PRIORITY_BAR_COLORS[priority],
  }))

  const workloadLoading = employeesQuery.isPending || ticketsQuery.isPending

  if (ticketsQuery.isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Admin dashboard" />
        <Card>
          <ErrorState
            message={ticketsQuery.error.message}
            onRetry={() => ticketsQuery.refetch()}
          />
        </Card>
      </div>
    )
  }

  const isLoading = ticketsQuery.isPending

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin dashboard"
        description="An overview of customers, employees and tickets."
        actions={
          <Button render={<Link to="/admin/tickets" />}>
            <TicketIcon className="size-4" />
            Manage tickets
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total customers"
          value={userCountValue(customersQuery.isError, customersQuery.data)}
          icon={Users}
          isLoading={customersQuery.isPending}
        />
        <StatCard
          label="Total employees"
          value={userCountValue(employeesQuery.isError, employeesQuery.data)}
          icon={Briefcase}
          isLoading={employeesQuery.isPending}
        />
        <StatCard label="Total tickets" value={tickets.length} icon={TicketIcon} isLoading={isLoading} />
        <StatCard
          label="Awaiting assignment"
          value={awaitingAssignment}
          icon={Inbox}
          hint="Unassigned and not closed"
          isLoading={isLoading}
        />
        <StatCard label="Open" value={countStatus('OPEN')} icon={CircleDot} isLoading={isLoading} />
        <StatCard label="Pending" value={countStatus('PENDING')} icon={Clock} isLoading={isLoading} />
        <StatCard label="Resolved" value={countStatus('RESOLVED')} icon={CircleCheck} isLoading={isLoading} />
        <StatCard label="Closed" value={countStatus('CLOSED')} icon={Lock} isLoading={isLoading} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent tickets</CardTitle>
            <CardDescription>Most recently updated.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="space-y-3">
                {[0, 1, 2].map((item) => (
                  <Skeleton key={item} className="h-14 w-full" />
                ))}
              </div>
            )}

            {!isLoading && recent.length === 0 && (
              <EmptyState
                title="No tickets yet"
                description="Tickets created by customers will appear here."
              />
            )}

            {recent.length > 0 && (
              <ul className="divide-y">
                {recent.map((ticket) => (
                  <li key={ticket.id}>
                    <Link
                      to={`/admin/tickets/${ticket.id}`}
                      className="flex items-center justify-between gap-3 py-3 hover:bg-muted/40"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {ticket.title}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {ticket.id} · {ticket.customer.name} ·{' '}
                          {ticket.assignee?.name ?? 'Unassigned'} · updated{' '}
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
            <CardTitle>Team workload</CardTitle>
            <CardDescription>Open and pending tickets per employee.</CardDescription>
          </CardHeader>
          <CardContent>
            {workloadLoading && (
              <div className="space-y-3">
                {[0, 1, 2].map((item) => (
                  <Skeleton key={item} className="h-10 w-full" />
                ))}
              </div>
            )}

            {employeesQuery.isError && (
              <p className="text-sm text-destructive">
                Could not load employees.{' '}
                <button
                  type="button"
                  onClick={() => employeesQuery.refetch()}
                  className="underline"
                >
                  Retry
                </button>
              </p>
            )}

            {!workloadLoading && employeesQuery.data && (
              <ul className="divide-y">
                {employeesQuery.data.map((employee) => {
                  const assigned = tickets.filter(
                    (ticket) => ticket.assignee?.id === employee.id,
                  )
                  const active = assigned.filter(
                    (ticket) =>
                      ticket.status === 'OPEN' || ticket.status === 'PENDING',
                  ).length
                  return (
                    <li
                      key={employee.id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {employee.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {assigned.length} assigned in total
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-medium">
                        {active} active
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DistributionCard
          title="Tickets by status"
          description="All tickets."
          rows={statusRows}
          isLoading={isLoading}
        />
        <DistributionCard
          title="Tickets by priority"
          description="All tickets."
          rows={priorityRows}
          isLoading={isLoading}
        />
      </div>
    </div>
  )
}