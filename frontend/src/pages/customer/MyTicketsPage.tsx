import { useState } from 'react'
import { CirclePlus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DataTable } from '@/components/common/DataTable'
import type { DataTableColumn } from '@/components/common/DataTable'
import { NativeSelect } from '@/components/common/NativeSelect'
import { PageHeader } from '@/components/common/PageHeader'
import { PriorityBadge, StatusBadge } from '@/components/common/TicketBadges'
import { Button } from '@/components/ui/button'
import { useCustomerTickets } from '@/hooks/useTickets'
import type { Ticket, TicketPriority, TicketStatus } from '@/types/ticket'
import { formatDate } from '@/utils/format'
import {
  PRIORITY_LABELS,
  PRIORITY_OPTIONS,
  STATUS_LABELS,
  STATUS_OPTIONS,
} from '@/utils/ticketMeta'

const columns: DataTableColumn<Ticket>[] = [
  { key: 'id', header: 'ID', cell: (row) => row.id },
  {
    key: 'title',
    header: 'Title',
    cell: (row) => (
      <Link
        to={`/customer/tickets/${row.id}`}
        className="font-medium text-primary hover:underline"
      >
        {row.title}
      </Link>
    ),
  },
  { key: 'category', header: 'Category', cell: (row) => row.category.name },
  {
    key: 'status',
    header: 'Status',
    cell: (row) => <StatusBadge status={row.status} />,
  },
  {
    key: 'priority',
    header: 'Priority',
    cell: (row) => <PriorityBadge priority={row.priority} />,
  },
  { key: 'updated', header: 'Updated', cell: (row) => formatDate(row.updatedAt) },
]

export default function MyTicketsPage() {
  const { data, isPending, isError, error, refetch } = useCustomerTickets()
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'ALL'>('ALL')
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | 'ALL'>(
    'ALL',
  )

  const filtered = (data ?? []).filter(
    (ticket) =>
      (statusFilter === 'ALL' || ticket.status === statusFilter) &&
      (priorityFilter === 'ALL' || ticket.priority === priorityFilter),
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="My tickets"
        description="Track the status of your support requests."
        actions={
          <Button render={<Link to="/customer/tickets/new" />}>
            <CirclePlus className="size-4" />
            Create ticket
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={filtered}
        getRowKey={(row) => row.id}
        searchText={(row) => `${row.id} ${row.title} ${row.category.name}`}
        searchPlaceholder="Search your tickets..."
        isLoading={isPending}
        isError={isError}
        errorMessage={error?.message}
        onRetry={() => refetch()}
        emptyTitle="No tickets found"
        emptyDescription="Tickets you create will appear here."
        emptyAction={
          <Button render={<Link to="/customer/tickets/new" />}>
            Create ticket
          </Button>
        }
        toolbar={
          <>
            <NativeSelect
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as TicketStatus | 'ALL')
              }
            >
              <option value="ALL">All statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </NativeSelect>
            <NativeSelect
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(event) =>
                setPriorityFilter(event.target.value as TicketPriority | 'ALL')
              }
            >
              <option value="ALL">All priorities</option>
              {PRIORITY_OPTIONS.map((priority) => (
                <option key={priority} value={priority}>
                  {PRIORITY_LABELS[priority]}
                </option>
              ))}
            </NativeSelect>
          </>
        }
      />
    </div>
  )
}