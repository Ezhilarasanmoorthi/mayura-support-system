import { useState } from 'react'
import { useSettingsStore } from '@/store/settingsStore'
import type { ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Search, SearchX } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

export interface DataTableColumn<T> {
  key: string
  header: string
  cell: (row: T) => ReactNode
  className?: string
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  data: T[]
  getRowKey: (row: T) => string
  searchText?: (row: T) => string
  searchPlaceholder?: string
  toolbar?: ReactNode
  pageSize?: number
  isLoading?: boolean
  isError?: boolean
  errorMessage?: string
  onRetry?: () => void
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: ReactNode
}

export function DataTable<T>({
  columns,
  data,
  getRowKey,
  searchText,
  searchPlaceholder = 'Search...',
  toolbar,
 pageSize: pageSizeProp,
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
  emptyTitle = 'No records found',
  emptyDescription,
  emptyAction,
}: DataTableProps<T>) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const storedPageSize = useSettingsStore((state) => state.rowsPerPage)
  const pageSize = pageSizeProp ?? storedPageSize
  const normalizedQuery = query.trim().toLowerCase()
  const filtered =
    searchText && normalizedQuery
      ? data.filter((row) =>
          searchText(row).toLowerCase().includes(normalizedQuery),
        )
      : data

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * pageSize
  const rows = filtered.slice(startIndex, startIndex + pageSize)

  const showFooter = !isLoading && !isError && filtered.length > 0

  return (
    <div className="space-y-4">
      {(searchText || toolbar) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {searchText && (
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setPage(1)
                }}
                placeholder={searchPlaceholder}
                aria-label="Search"
                className="pl-9"
              />
            </div>
          )}
          {toolbar && <div className="flex flex-wrap gap-2">{toolbar}</div>}
        </div>
      )}

      <div className="overflow-hidden rounded-lg border bg-card">
        {isError ? (
          <ErrorState message={errorMessage} onRetry={onRetry} />
        ) : isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: Math.min(pageSize, 5) }, (_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          normalizedQuery ? (
            <EmptyState
              icon={SearchX}
              title="No matching results"
              description="Try a different search term."
            />
          ) : (
            <EmptyState
              title={emptyTitle}
              description={emptyDescription}
              action={emptyAction}
            />
          )
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      scope="col"
                      className={cn('px-4 py-3 font-medium', column.className)}
                    >
                      {column.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.map((row) => (
                  <tr key={getRowKey(row)} className="hover:bg-muted/40">
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn('px-4 py-3', column.className)}
                      >
                        {column.cell(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showFooter && (
          <div className="flex flex-col gap-2 border-t px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="text-muted-foreground">
              Showing {startIndex + 1} to {startIndex + rows.length} of{' '}
              {filtered.length}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage <= 1}
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>
              <span className="text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage >= totalPages}
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}