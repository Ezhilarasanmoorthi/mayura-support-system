import { ChartColumn } from 'lucide-react'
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

export interface DistributionRow {
  key: string
  label: string
  value: number
  barClassName: string
}

interface DistributionCardProps {
  title: string
  description?: string
  rows: DistributionRow[]
  isLoading?: boolean
}

export function DistributionCard({
  title,
  description,
  rows,
  isLoading = false,
}: DistributionCardProps) {
  const total = rows.reduce((sum, row) => sum + row.value, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[0, 1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-8 w-full" />
            ))}
          </div>
        ) : total === 0 ? (
          <EmptyState icon={ChartColumn} title="No data yet" />
        ) : (
          <ul className="space-y-4">
            {rows.map((row) => {
              const percent = Math.round((row.value / total) * 100)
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
        )}
      </CardContent>
    </Card>
  )
}