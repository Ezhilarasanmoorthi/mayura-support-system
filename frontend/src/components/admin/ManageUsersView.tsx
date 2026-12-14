import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { TemporaryPasswordDialog } from '@/components/admin/TemporaryPasswordDialog'
import type { CreatedCredentials } from '@/components/admin/TemporaryPasswordDialog'
import { UserFormDialog } from '@/components/admin/UserFormDialog'
import type { UserFormTarget } from '@/components/admin/UserFormDialog'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { DataTable } from '@/components/common/DataTable'
import type { DataTableColumn } from '@/components/common/DataTable'
import { NativeSelect } from '@/components/common/NativeSelect'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import {
  useCreateUser,
  useSetUserActive,
  useUpdateUser,
} from '@/hooks/useUsers'
import { cn } from '@/lib/utils'
import type { Ticket } from '@/types/ticket'
import type { ManagedUser } from '@/types/user'
import { formatDate, getInitials } from '@/utils/format'
import type { UserFormValues } from '@/utils/userSchemas'

type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE'

const COPY: Record<
  ManagedUser['role'],
  { singular: string; plural: string; description: string }
> = {
  CUSTOMER: {
    singular: 'Customer',
    plural: 'Customers',
    description: 'Manage customer accounts and see their ticket activity.',
  },
  EMPLOYEE: {
    singular: 'Employee',
    plural: 'Employees',
    description: 'Manage support staff and see their current workload.',
  },
}

function ActiveBadge({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        active
          ? 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300'
          : 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300',
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}

interface ManageUsersViewProps {
  role: ManagedUser['role']
  users: ManagedUser[]
  isLoading: boolean
  isError: boolean
  errorMessage?: string
  onRetry: () => void
  // Used only for the ticket counts. Counts show "-" until it loads.
  tickets: Ticket[] | undefined
}

export function ManageUsersView({
  role,
  users,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  tickets,
}: ManageUsersViewProps) {
  const copy = COPY[role]
  const create = useCreateUser(role)
  const update = useUpdateUser()
  const setActive = useSetUserActive()

  const [target, setTarget] = useState<UserFormTarget | null>(null)
  const [deactivating, setDeactivating] = useState<ManagedUser | null>(null)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  // The one-time sign-in details of a user that was just created.
  const [createdCredentials, setCreatedCredentials] =
    useState<CreatedCredentials | null>(null)

  const filtered = users.filter(
    (user) =>
      statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' ? user.active : !user.active),
  )

  const statsFor = (user: ManagedUser) => {
    if (!tickets) return null
    const mine = tickets.filter((ticket) =>
      role === 'CUSTOMER'
        ? ticket.customer.id === user.id
        : ticket.assignee?.id === user.id,
    )
    const active = mine.filter(
      (ticket) => ticket.status === 'OPEN' || ticket.status === 'PENDING',
    ).length
    return { total: mine.length, active }
  }

  const openCreate = () => {
    create.reset()
    setTarget({ mode: 'create' })
  }

  const openEdit = (user: ManagedUser) => {
    update.reset()
    setTarget({ mode: 'edit', user })
  }

  const closeCredentials = () => {
    setCreatedCredentials(null)
    // Also forget the password held in memory by the request.
    create.reset()
  }

  const handleSubmit = (values: UserFormValues) => {
    if (!target) return

    if (target.mode === 'create') {
      create.mutate(values, {
        onSuccess: (result) => {
          toast.success(`${copy.singular} added`)
          setTarget(null)
          setCreatedCredentials({
            name: result.user.name,
            email: result.user.email,
            temporaryPassword: result.temporaryPassword,
          })
        },
      })
      return
    }

    update.mutate(
      { userId: target.user.id, input: values },
      {
        onSuccess: () => {
          toast.success(`${copy.singular} updated`)
          setTarget(null)
        },
      },
    )
  }

  const handleActivate = (user: ManagedUser) => {
    setActive.mutate(
      { userId: user.id, active: true },
      {
        onSuccess: () => toast.success(`${user.name} is now active`),
        onError: (error) => toast.error(error.message),
      },
    )
  }

  const handleDeactivate = () => {
    if (!deactivating) return
    const user = deactivating
    setActive.mutate(
      { userId: user.id, active: false },
      {
        onSuccess: () => toast.success(`${user.name} is now inactive`),
        onError: (error) => toast.error(error.message),
        onSettled: () => setDeactivating(null),
      },
    )
  }

  const deactivatingActiveCount = deactivating
    ? (statsFor(deactivating)?.active ?? 0)
    : 0
  const deactivateDescription =
    deactivating && role === 'EMPLOYEE' && deactivatingActiveCount > 0
      ? `${deactivating.name} still has ${deactivatingActiveCount} open or pending ticket${deactivatingActiveCount === 1 ? '' : 's'}. They stay assigned until you reassign them.`
      : 'They will be marked inactive. You can reactivate them at any time.'

  const columns: DataTableColumn<ManagedUser>[] = [
    {
      key: 'user',
      header: copy.singular,
      cell: (row) => (
        <div className="flex items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
            {getInitials(row.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium">{row.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {row.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      cell: (row) =>
        row.phone ?? <span className="text-muted-foreground">-</span>,
    },
    {
      key: 'tickets',
      header: role === 'CUSTOMER' ? 'Tickets' : 'Workload',
      cell: (row) => {
        const stats = statsFor(row)
        if (!stats) return <span className="text-muted-foreground">-</span>
        return role === 'CUSTOMER'
          ? `${stats.total}`
          : `${stats.active} active / ${stats.total} total`
      },
    },
    {
      key: 'status',
      header: 'Status',
      cell: (row) => <ActiveBadge active={row.active} />,
    },
    { key: 'joined', header: 'Joined', cell: (row) => formatDate(row.joinedAt) },
    {
      key: 'actions',
      header: '',
      className: 'text-right',
      cell: (row) => (
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => openEdit(row)}>
            Edit
          </Button>
          {row.active ? (
            <Button
              variant="outline"
              size="sm"
              className="text-destructive"
              onClick={() => setDeactivating(row)}
            >
              Deactivate
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              disabled={
                setActive.isPending && setActive.variables?.userId === row.id
              }
              onClick={() => handleActivate(row)}
            >
              Activate
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={copy.plural}
        description={copy.description}
        actions={
          <Button onClick={openCreate}>
            <UserPlus className="size-4" />
            Add {copy.singular.toLowerCase()}
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={filtered}
        getRowKey={(row) => row.id}
        searchText={(row) => `${row.name} ${row.email} ${row.phone ?? ''}`}
        searchPlaceholder={`Search ${copy.plural.toLowerCase()}...`}
        isLoading={isLoading}
        isError={isError}
        errorMessage={errorMessage}
        onRetry={onRetry}
        emptyTitle={`No ${copy.plural.toLowerCase()} yet`}
        emptyDescription={`Add a ${copy.singular.toLowerCase()} to get started.`}
        emptyAction={
          <Button onClick={openCreate}>
            Add {copy.singular.toLowerCase()}
          </Button>
        }
        toolbar={
          <NativeSelect
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
          >
            <option value="ALL">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </NativeSelect>
        }
      />

      <UserFormDialog
        target={target}
        roleLabel={copy.singular}
        isSaving={create.isPending || update.isPending}
        errorMessage={
          target?.mode === 'edit'
            ? update.error?.message
            : create.error?.message
        }
        onSubmit={handleSubmit}
        onClose={() => setTarget(null)}
      />

      <TemporaryPasswordDialog
        credentials={createdCredentials}
        onClose={closeCredentials}
      />

      <ConfirmDialog
        open={deactivating !== null}
        title={deactivating ? `Deactivate ${deactivating.name}?` : 'Deactivate?'}
        description={deactivateDescription}
        confirmLabel="Deactivate"
        destructive
        isLoading={setActive.isPending}
        onCancel={() => setDeactivating(null)}
        onConfirm={handleDeactivate}
      />
    </div>
  )
}