import { useState } from 'react'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { CategoryFormDialog } from '@/components/admin/CategoryFormDialog'
import type { CategoryFormTarget } from '@/components/admin/CategoryFormDialog'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { DataTable } from '@/components/common/DataTable'
import type { DataTableColumn } from '@/components/common/DataTable'
import { PageHeader } from '@/components/common/PageHeader'
import { PriorityBadge } from '@/components/common/TicketBadges'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useAllTickets } from '@/hooks/useAdminTickets'
import {
  useCreateCategory,
  useDeleteCategory,
  useRenameCategory,
} from '@/hooks/useCategoryAdmin'
import { useCategories } from '@/hooks/useTickets'
import type { TicketCategory } from '@/types/ticket'
import { PRIORITY_OPTIONS } from '@/utils/ticketMeta'
import type { CategoryFormValues } from '@/utils/userSchemas'

export default function AdminCategoriesPage() {
  const categoriesQuery = useCategories()
  const ticketsQuery = useAllTickets()
  const create = useCreateCategory()
  const rename = useRenameCategory()
  const remove = useDeleteCategory()

  const [target, setTarget] = useState<CategoryFormTarget | null>(null)
  const [deleting, setDeleting] = useState<TicketCategory | null>(null)

  const tickets = ticketsQuery.data
  const categoryCount = (categoryId: string) =>
    tickets
      ? tickets.filter((ticket) => ticket.category.id === categoryId).length
      : null
  const priorityCount = (priority: string) =>
    tickets
      ? tickets.filter((ticket) => ticket.priority === priority).length
      : null

  const openCreate = () => {
    create.reset()
    setTarget({ mode: 'create' })
  }

  const openEdit = (category: TicketCategory) => {
    rename.reset()
    setTarget({ mode: 'edit', category })
  }

  const handleSubmit = (values: CategoryFormValues) => {
    if (!target) return

    if (target.mode === 'create') {
      create.mutate(values.name, {
        onSuccess: () => {
          toast.success('Category added')
          setTarget(null)
        },
      })
      return
    }

    rename.mutate(
      { categoryId: target.category.id, name: values.name },
      {
        onSuccess: () => {
          toast.success('Category renamed')
          setTarget(null)
        },
      },
    )
  }

  const handleDelete = () => {
    if (!deleting) return
    const category = deleting
    remove.mutate(category.id, {
      onSuccess: () => toast.success(`${category.name} deleted`),
      onError: (error) => toast.error(error.message),
      onSettled: () => setDeleting(null),
    })
  }

  const columns: DataTableColumn<TicketCategory>[] = [
    {
      key: 'name',
      header: 'Category',
      cell: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      key: 'tickets',
      header: 'Tickets',
      cell: (row) => categoryCount(row.id) ?? '-',
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right',
      cell: (row) => {
        const used = categoryCount(row.id) ?? 0
        return (
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => openEdit(row)}>
              Rename
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-destructive"
              disabled={used > 0}
              title={
                used > 0
                  ? `Used by ${used} ticket${used === 1 ? '' : 's'}`
                  : undefined
              }
              onClick={() => setDeleting(row)}
            >
              Delete
            </Button>
          </div>
        )
      },
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories & priorities"
        description="Organise how tickets are classified."
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            Add category
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={categoriesQuery.data ?? []}
        getRowKey={(row) => row.id}
        searchText={(row) => row.name}
        searchPlaceholder="Search categories..."
        isLoading={categoriesQuery.isPending}
        isError={categoriesQuery.isError}
        errorMessage={categoriesQuery.error?.message}
        onRetry={() => categoriesQuery.refetch()}
        emptyTitle="No categories yet"
        emptyDescription="Customers pick a category when they create a ticket."
        emptyAction={<Button onClick={openCreate}>Add category</Button>}
      />

      <Card>
        <CardHeader>
          <CardTitle>Priority levels</CardTitle>
          <CardDescription>
            These levels are fixed in the app for now. Editing them needs a
            backend contract, so this list is read-only.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-y">
            {PRIORITY_OPTIONS.map((priority) => (
              <li
                key={priority}
                className="flex items-center justify-between gap-3 py-3"
              >
                <PriorityBadge priority={priority} />
                <span className="text-sm text-muted-foreground">
                  {priorityCount(priority) ?? '-'} tickets
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <CategoryFormDialog
        target={target}
        isSaving={create.isPending || rename.isPending}
        errorMessage={
          target?.mode === 'edit'
            ? rename.error?.message
            : create.error?.message
        }
        onSubmit={handleSubmit}
        onClose={() => setTarget(null)}
      />

      <ConfirmDialog
        open={deleting !== null}
        title={deleting ? `Delete ${deleting.name}?` : 'Delete category?'}
        description="This cannot be undone."
        confirmLabel="Delete"
        destructive
        isLoading={remove.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={handleDelete}
      />
    </div>
  )
}