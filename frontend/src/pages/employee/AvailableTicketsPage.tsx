import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { DataTable } from '@/components/common/DataTable'
import type { DataTableColumn } from '@/components/common/DataTable'
import { NativeSelect } from '@/components/common/NativeSelect'
import { PageHeader } from '@/components/common/PageHeader'
import { PriorityBadge } from '@/components/common/TicketBadges'
import { Button } from '@/components/ui/button'
import { useAvailableTickets, useClaimTicket } from '@/hooks/useTickets'
import type { Ticket, TicketPriority } from '@/types/ticket'
import { formatDate } from '@/utils/format'
import { PRIORITY_LABELS, PRIORITY_OPTIONS } from '@/utils/ticketMeta'

export default function AvailableTicketsPage() {
  const { data, isPending, isError, error, refetch } = useAvailableTickets()
  const claim = useClaimTicket()
  const [selected, setSelected] = useState<Ticket | null>(null)
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | 'ALL'>(
    'ALL',
  )

  const filtered = (data ?? []).filter(
    (ticket) => priorityFilter === 'ALL' || ticket.priority === priorityFilter,
  )

  const handleConfirm = () => {
    if (!selected) return
    const target = selected
    claim.mutate(target.id, {
      onSuccess: () => toast.success(`${target.id} is now assigned to you`),
      onError: (claimError) => toast.error(claimError.message),
      onSettled: () => setSelected(null),
    })
  }

  const columns: DataTableColumn<Ticket>[] = [
    { key: 'id', header: 'ID', cell: (row) => row.id },
    {
      key: 'title',
      header: 'Title',
      cell: (row) => (
        <Link
          to={`/employee/available-tickets/${row.id}`}
          className="font-medium text-primary hover:underline"
        >
          {row.title}
        </Link>
      ),
    },
    { key: 'customer', header: 'Customer', cell: (row) => row.customer.name },
    { key: 'category', header: 'Category', cell: (row) => row.category.name },
    {
      key: 'priority',
      header: 'Priority',
      cell: (row) => <PriorityBadge priority={row.priority} />,
    },
    { key: 'created', header: 'Created', cell: (row) => formatDate(row.createdAt) },
    {
      key: 'action',
      header: '',
      className: 'text-right',
      cell: (row) => (
        <Button size="sm" onClick={() => setSelected(row)}>
          Take ticket
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Available tickets"
        description="Unassigned tickets waiting for someone to pick them up."
      />

      <DataTable
        columns={columns}
        data={filtered}
        getRowKey={(row) => row.id}
        searchText={(row) => `${row.id} ${row.title} ${row.customer.name}`}
        searchPlaceholder="Search available tickets..."
        isLoading={isPending}
        isError={isError}
        errorMessage={error?.message}
        onRetry={() => refetch()}
        emptyTitle="No available tickets"
        emptyDescription="All tickets are currently assigned. Check back later."
        toolbar={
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
        }
      />

      <ConfirmDialog
        open={selected !== null}
        title="Take this ticket?"
        description={
          selected
            ? `${selected.id}: ${selected.title} will be assigned to you.`
            : undefined
        }
        confirmLabel="Take ticket"
        isLoading={claim.isPending}
        onCancel={() => setSelected(null)}
        onConfirm={handleConfirm}
      />
    </div>
  )
}