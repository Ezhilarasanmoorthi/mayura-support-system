import { CircleCheck, Hourglass, Percent, ClipboardList } from 'lucide-react'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { WorkloadOverview } from '@/components/employee/WorkloadOverview'
import { Card } from '@/components/ui/card'
import { useAssignedTickets } from '@/hooks/useTickets'
import { formatDuration, summarizeWorkload } from '@/utils/employeeStats'

export default function PerformancePage() {
  const { data, isPending, isError, refetch } = useAssignedTickets()
  const summary = summarizeWorkload(data ?? [])

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Workload & performance" />
        <Card>
          <ErrorState onRetry={() => refetch()} />
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workload & performance"
        description="How your assigned tickets are distributed and resolved."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Assigned tickets" value={summary.total} icon={ClipboardList} isLoading={isPending} />
        <StatCard
          label="Resolved & closed"
          value={summary.resolvedCount}
          icon={CircleCheck}
          isLoading={isPending}
        />
        <StatCard
          label="Resolution rate"
          value={`${summary.resolutionRate}%`}
          icon={Percent}
          isLoading={isPending}
        />
        <StatCard
          label="Avg. time to resolve"
          value={
            summary.avgResolutionHours === null
              ? '-'
              : formatDuration(summary.avgResolutionHours)
          }
          icon={Hourglass}
          hint="Estimate from mock timestamps"
          isLoading={isPending}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <WorkloadOverview summary={summary} isLoading={isPending} showPriority />
      </div>
    </div>
  )
}