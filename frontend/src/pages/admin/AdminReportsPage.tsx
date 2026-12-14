import { useState } from 'react'
import { Hourglass, Inbox, Percent, Ticket as TicketIcon } from 'lucide-react'
import { BarBreakdownChart } from '@/components/charts/BarBreakdownChart'
import { ChartCard } from '@/components/charts/ChartCard'
import { CHART_COLORS } from '@/components/charts/chartTheme'
import { DonutChart } from '@/components/charts/DonutChart'
import { TrendLineChart } from '@/components/charts/TrendLineChart'
import { DataTable } from '@/components/common/DataTable'
import type { DataTableColumn } from '@/components/common/DataTable'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { RangeSelect } from '@/components/reports/RangeSelect'
import { Card } from '@/components/ui/card'
import { useAllTickets } from '@/hooks/useAdminTickets'
import { useEmployees } from '@/hooks/useUsers'
import { formatDuration, summarizeWorkload } from '@/utils/employeeStats'
import {
  REPORT_RANGES,
  filterTicketsByRange,
  resolveRangeDays,
} from '@/utils/reportRange'
import type { ReportRange } from '@/utils/reportRange'
import {
  buildEmployeePerformance,
  buildTrend,
  countByCategory,
} from '@/utils/reportStats'
import type { EmployeePerformance } from '@/utils/reportStats'
import {
  PRIORITY_CHART_COLORS,
  PRIORITY_LABELS,
  PRIORITY_OPTIONS,
  STATUS_CHART_COLORS,
  STATUS_LABELS,
  STATUS_OPTIONS,
} from '@/utils/ticketMeta'

const performanceColumns: DataTableColumn<EmployeePerformance>[] = [
  {
    key: 'name',
    header: 'Employee',
    cell: (row) => (
      <span className="font-medium">
        {row.name}
        {!row.isActive && (
          <span className="ml-2 text-xs text-muted-foreground">(inactive)</span>
        )}
      </span>
    ),
  },
  { key: 'assigned', header: 'Assigned', cell: (row) => row.assigned },
  { key: 'active', header: 'Open / pending', cell: (row) => row.activeTickets },
  { key: 'resolved', header: 'Resolved & closed', cell: (row) => row.resolved },
  {
    key: 'rate',
    header: 'Resolution rate',
    cell: (row) => (row.assigned > 0 ? `${row.resolutionRate}%` : '-'),
  },
  {
    key: 'avg',
    header: 'Avg. time to resolve',
    cell: (row) =>
      row.avgResolutionHours === null
        ? '-'
        : formatDuration(row.avgResolutionHours),
  },
]

export default function AdminReportsPage() {
  const ticketsQuery = useAllTickets()
  const employeesQuery = useEmployees()
  const [range, setRange] = useState<ReportRange>('30')

  if (ticketsQuery.isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Reports" />
        <Card>
          <ErrorState
            message={ticketsQuery.error.message}
            onRetry={() => ticketsQuery.refetch()}
          />
        </Card>
      </div>
    )
  }

  const allTickets = ticketsQuery.data ?? []
  const tickets = filterTicketsByRange(allTickets, range)
  const rangeDays = resolveRangeDays(range, allTickets)
  const summary = summarizeWorkload(tickets)
  const trend = buildTrend(allTickets, rangeDays)
  const unassigned = tickets.filter(
    (ticket) => ticket.assignee === null && ticket.status !== 'CLOSED',
  ).length
  const isLoading = ticketsQuery.isPending

  const statusItems = STATUS_OPTIONS.map((status) => ({
    key: status,
    label: STATUS_LABELS[status],
    value: summary.byStatus[status],
    color: STATUS_CHART_COLORS[status],
  }))

  const priorityItems = PRIORITY_OPTIONS.map((priority) => ({
    key: priority,
    label: PRIORITY_LABELS[priority],
    value: summary.byPriority[priority],
    color: PRIORITY_CHART_COLORS[priority],
  }))

  const categoryItems = countByCategory(tickets)
  const performance = buildEmployeePerformance(
    tickets,
    employeesQuery.data ?? [],
  )
  const trendHasData = trend.some((point) => point.created + point.resolved > 0)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Ticket volume, resolution and team performance."
        actions={
          <RangeSelect value={range} options={REPORT_RANGES} onChange={setRange} />
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Tickets created" value={summary.total} icon={TicketIcon} isLoading={isLoading} />
        <StatCard
          label="Resolution rate"
          value={`${summary.resolutionRate}%`}
          icon={Percent}
          hint={`${summary.resolvedCount} resolved or closed`}
          isLoading={isLoading}
        />
        <StatCard
          label="Avg. time to resolve"
          value={
            summary.avgResolutionHours === null
              ? '-'
              : formatDuration(summary.avgResolutionHours)
          }
          icon={Hourglass}
          hint="Estimate: created to last update"
          isLoading={isLoading}
        />
        <StatCard
          label="Awaiting assignment"
          value={unassigned}
          icon={Inbox}
          hint="Unassigned and not closed"
          isLoading={isLoading}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ChartCard
          className="lg:col-span-2"
          title="Tickets over time"
          description={`Created and resolved per ${rangeDays <= 31 ? 'day' : 'week'}. Resolved uses the last update time as an estimate.`}
          isLoading={isLoading}
          isEmpty={!trendHasData}
        >
          <TrendLineChart
            data={trend}
            xKey="label"
            series={[
              { key: 'created', label: 'Created', color: CHART_COLORS.primary },
              { key: 'resolved', label: 'Resolved', color: CHART_COLORS.success },
            ]}
          />
        </ChartCard>

        <ChartCard
          title="Status breakdown"
          description="Tickets created in this period."
          isLoading={isLoading}
          isEmpty={summary.total === 0}
        >
          <DonutChart items={statusItems} centerLabel="tickets" />
        </ChartCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Priority breakdown"
          description="Tickets created in this period."
          isLoading={isLoading}
          isEmpty={summary.total === 0}
        >
          <BarBreakdownChart items={priorityItems} valueLabel="Tickets" />
        </ChartCard>

        <ChartCard
          title="Tickets by category"
          description="Tickets created in this period."
          isLoading={isLoading}
          isEmpty={categoryItems.length === 0}
        >
          <BarBreakdownChart
            items={categoryItems}
            valueLabel="Tickets"
            layout="vertical"
          />
        </ChartCard>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Employee performance</h2>
        <DataTable
          columns={performanceColumns}
          data={performance}
          getRowKey={(row) => row.id}
          isLoading={employeesQuery.isPending || isLoading}
          isError={employeesQuery.isError}
          errorMessage={employeesQuery.error?.message}
          onRetry={() => employeesQuery.refetch()}
          emptyTitle="No employees yet"
          emptyDescription="Add employees to see how they are performing."
        />
      </section>
    </div>
  )
}