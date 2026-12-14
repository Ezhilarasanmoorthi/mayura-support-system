import { ChartNoAxesColumn } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import type { TicketPriority, TicketStatus } from '@/types/ticket'
import type { WorkloadSummary } from '@/utils/employeeStats'
import {
  PRIORITY_LABELS,
  PRIORITY_OPTIONS,
  STATUS_LABELS,
  STATUS_OPTIONS,
} from '@/utils/ticketMeta'

const STATUS_BAR_COLORS: Record<TicketStatus, string> = {
  OPEN: 'bg-blue-500',
  PENDING: 'bg-amber-500',
  RESOLVED: 'bg-green-500',
  CLOSED: 'bg-slate-400',
}

const PRIORITY_BAR_COLORS: Record<TicketPriority, string> = {
  LOW: 'bg-slate-400',
  MEDIUM: 'bg-indigo-500',
  HIGH: 'bg-orange-500',
  URGENT: 'bg-red-500',
}

interface BarRow {
  key: string
  label: string
  value: number
  barClassName: string
}

function DistributionBars({ rows, total }: { rows: BarRow[]; total: number }) {
  return (
    <ul className="space-y-4">
      {rows.map((row) => {
        const percent = total > 0 ? Math.round((row.value / total) * 100) : 0
        return (
          <li key={row.key}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span>{row.label}</span>
              <span className="text-muted-foreground">
                {row.value} ({percent}%)
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className={cn('h-full rounded-full', row.barClassName)}
                style={{ width: `${percent}%` }}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}

interface WorkloadOverviewProps {
  summary: WorkloadSummary
  isLoading?: boolean
  showPriority?: boolean
}

export function WorkloadOverview({
  summary,
  isLoading = false,
  showPriority = false,
}: WorkloadOverviewProps) {
  const renderBody = (rows: BarRow[]) => {
    if (isLoading) {
      return (
        <div className="space-y-4">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-8 w-full" />
          ))}
        </div>
      )
    }
    if (summary.total === 0) {
      return (
        <EmptyState
          icon={ChartNoAxesColumn}
          title="No workload yet"
          description="Tickets assigned to you will be summarised here."
        />
      )
    }
    return <DistributionBars rows={rows} total={summary.total} />
  }

  const statusRows: BarRow[] = STATUS_OPTIONS.map((status) => ({
    key: status,
    label: STATUS_LABELS[status],
    value: summary.byStatus[status],
    barClassName: STATUS_BAR_COLORS[status],
  }))

  const priorityRows: BarRow[] = PRIORITY_OPTIONS.map((priority) => ({
    key: priority,
    label: PRIORITY_LABELS[priority],
    value: summary.byPriority[priority],
    barClassName: PRIORITY_BAR_COLORS[priority],
  }))

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Workload by status</CardTitle>
          <CardDescription>Your assigned tickets.</CardDescription>
        </CardHeader>
        <CardContent>{renderBody(statusRows)}</CardContent>
      </Card>

      {showPriority && (
        <Card>
          <CardHeader>
            <CardTitle>Workload by priority</CardTitle>
            <CardDescription>Your assigned tickets.</CardDescription>
          </CardHeader>
          <CardContent>{renderBody(priorityRows)}</CardContent>
        </Card>
      )}
    </>
  )
}