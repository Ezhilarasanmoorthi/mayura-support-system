import type { ReactNode } from 'react'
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

interface ChartCardProps {
  title: string
  description?: string
  isLoading?: boolean
  isEmpty?: boolean
  emptyTitle?: string
  className?: string
  children: ReactNode
}

export function ChartCard({
  title,
  description,
  isLoading = false,
  isEmpty = false,
  emptyTitle = 'No data for this period',
  className,
  children,
}: ChartCardProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : isEmpty ? (
          <EmptyState icon={ChartColumn} title={emptyTitle} />
        ) : (
          children
        )}
      </CardContent>
    </Card>
  )
}