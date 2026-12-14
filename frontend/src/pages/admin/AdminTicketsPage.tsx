import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { AssignTicketDialog } from '@/components/admin/AssignTicketDialog'
import { DataTable } from '@/components/common/DataTable'
import type { DataTableColumn } from '@/components/common/DataTable'
import { NativeSelect } from '@/components/common/NativeSelect'
import { PageHeader } from '@/components/common/PageHeader'
import { PriorityBadge, StatusBadge } from '@/components/common/TicketBadges'
import { Button } from '@/components/ui/button'
import { useAllTickets, useAssignTicket } from '@/hooks/useAdminTickets'
import { useCategories } from '@/hooks/useTickets'
import { useEmployees } from '@/hooks/useUsers'
import type { Ticket, TicketPriority, TicketStatus } from '@/types/ticket'
import type { UserSummary } from '@/types/user'
import { formatDate } from '@/utils/format'
import {
  PRIORITY_LABELS,
  PRIORITY_OPTIONS,
  STATUS_LABELS,
  STATUS_OPTIONS,
} from '@/utils/ticketMeta'

export default function AdminTicketsPage() {
  const ticketsQuery = useAllTickets()
  const employeesQuery = useEmployees()
  const categoriesQuery = useCategories()
  const assign = useAssignTicket()

  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'ALL'>('ALL')
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | 'ALL'>(
    'ALL',
  )
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [assigneeFilter, setAssigneeFilter] = useState('ALL')
  const [assigning, setAssigning] = useState<Ticket | null>(null)

  const filtered = (ticketsQuery.data ?? []).filter((ticket) => {
    if (statusFilter !== 'ALL' && ticket.status !== statusFilter) return false
    if (priorityFilter !== 'ALL' && ticket.priority !== priorityFilter) {
      return false
    }
    if (categoryFilter !== 'ALL' && ticket.category.id !== categoryFilter) {
      return false
    }
    if (assigneeFilter === 'UNASSIGNED') return ticket.assignee === null
    if (assigneeFilter !== 'ALL') return ticket.assignee?.id === assigneeFilter
    return true
  })

  const handleAssign = (assignee: UserSummary | null) => {
    if (!assigning) return
    const target = assigning
    assign.mutate(
      { ticketId: target.id, assignee },
      {
        onSuccess: () => {
          toast.success(
            assignee
              ? `${target.id} assigned to ${assignee.name}`
              : `${target.id} is now unassigned`,
          )
          setAssigning(null)
        },
        onError: (error) => toast.error(error.message),
      },
    )
  }

  const columns: DataTableColumn<Ticket>[] = [
    { key: 'id', header: 'ID', cell: (row) => row.id },
    {
      key: 'title',
      header: 'Title',
      cell: (row) => (
        <Link
          to={`/admin/tickets/${row.id}`}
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
    {
      key: 'assignee',
      header: 'Assignee',
      cell: (row) =>
        row.assignee?.name ?? (
          <span className="text-muted-foreground">Unassigned</span>
        ),
    },
    { key: 'updated', header: 'Updated', cell: (row) => formatDate(row.updatedAt) },
    {
      key: 'action',
      header: '',
      className: 'text-right',
      cell: (row) => (
        <Button variant="outline" size="sm" onClick={() => setAssigning(row)}>
          {row.assignee ? 'Reassign' : 'Assign'}
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tickets"
        description="View, filter and assign every support ticket."
      />

      <DataTable
        columns={columns}
        data={filtered}
        getRowKey={(row) => row.id}
        searchText={(row) =>
          `${row.id} ${row.title} ${row.customer.name} ${row.assignee?.name ?? ''}`
        }
        searchPlaceholder="Search tickets..."
        isLoading={ticketsQuery.isPending}
        isError={ticketsQuery.isError}
        errorMessage={ticketsQuery.error?.message}
        onRetry={() => ticketsQuery.refetch()}
        emptyTitle="No tickets found"
        emptyDescription="Tickets created by customers will appear here."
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
            <NativeSelect
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="ALL">All categories</option>
              {(categoriesQuery.data ?? []).map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </NativeSelect>
            <NativeSelect
              aria-label="Filter by assignee"
              value={assigneeFilter}
              onChange={(event) => setAssigneeFilter(event.target.value)}
            >
              <option value="ALL">All assignees</option>
              <option value="UNASSIGNED">Unassigned</option>
              {(employeesQuery.data ?? []).map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </NativeSelect>
          </>
        }
      />

      <AssignTicketDialog
        ticket={assigning}
        employees={employeesQuery.data ?? []}
        isLoadingEmployees={employeesQuery.isPending}
        hasEmployeesError={employeesQuery.isError}
        onRetryEmployees={() => employeesQuery.refetch()}
        isSaving={assign.isPending}
        onSubmit={handleAssign}
        onClose={() => setAssigning(null)}
      />
    </div>
  )
}