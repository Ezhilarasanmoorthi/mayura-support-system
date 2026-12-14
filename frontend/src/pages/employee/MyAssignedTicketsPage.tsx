import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DataTable } from '@/components/common/DataTable'
import type { DataTableColumn } from '@/components/common/DataTable'
import { NativeSelect } from '@/components/common/NativeSelect'
import { PageHeader } from '@/components/common/PageHeader'
import { PriorityBadge, StatusBadge } from '@/components/common/TicketBadges'
import { useAssignedTickets } from '@/hooks/useTickets'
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
        to={`/employee/my-tickets/${row.id}`}
        className="font-medium text-primary hover:underline"
      >
        {row.title}
      </Link>
    ),
  },
  { key: 'customer', header: 'Customer', cell: (row) => row.customer.name },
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

export default function MyAssignedTicketsPage() {
  const { data, isPending, isError, error, refetch } = useAssignedTickets()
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
        description="Tickets assigned to you."
      />

      <DataTable
        columns={columns}
        data={filtered}
        getRowKey={(row) => row.id}
        searchText={(row) => `${row.id} ${row.title} ${row.customer.name}`}
        searchPlaceholder="Search assigned tickets..."
        isLoading={isPending}
        isError={isError}
        errorMessage={error?.message}
        onRetry={() => refetch()}
        emptyTitle="No assigned tickets"
        emptyDescription="Pick up a ticket from the available list to get started."
        emptyAction={
          <Link
            to="/employee/available-tickets"
            className="text-sm text-primary hover:underline"
          >
            View available tickets
          </Link>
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