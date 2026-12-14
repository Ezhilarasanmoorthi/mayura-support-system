import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { FormDialog } from '@/components/common/FormDialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { TicketCategory } from '@/types/ticket'
import { categorySchema } from '@/utils/userSchemas'
import type { CategoryFormValues } from '@/utils/userSchemas'

export type CategoryFormTarget =
  | { mode: 'create' }
  | { mode: 'edit'; category: TicketCategory }

interface CategoryFormProps {
  target: CategoryFormTarget
  isSaving: boolean
  errorMessage?: string
  onSubmit: (values: CategoryFormValues) => void
  onCancel: () => void
}

function CategoryForm({
  target,
  isSaving,
  errorMessage,
  onSubmit,
  onCancel,
}: CategoryFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: target.mode === 'edit' ? target.category.name : '',
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {errorMessage && (
        <div
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {errorMessage}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="category-name">Category name</Label>
        <Input
          id="category-name"
          autoComplete="off"
          aria-invalid={!!errors.name}
          {...register('name')}
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving && <Loader2 className="size-4 animate-spin" />}
          {isSaving ? 'Saving...' : 'Save'}
        </Button>
      </div>
    </form>
  )
}

interface CategoryFormDialogProps {
  target: CategoryFormTarget | null
  isSaving: boolean
  errorMessage?: string
  onSubmit: (values: CategoryFormValues) => void
  onClose: () => void
}

export function CategoryFormDialog({
  target,
  isSaving,
  errorMessage,
  onSubmit,
  onClose,
}: CategoryFormDialogProps) {
  return (
    <FormDialog
      open={target !== null}
      title={target?.mode === 'edit' ? 'Rename category' : 'Add category'}
      isBusy={isSaving}
      onClose={onClose}
    >
      {target && (
        <CategoryForm
          key={target.mode === 'edit' ? target.category.id : 'new'}
          target={target}
          isSaving={isSaving}
          errorMessage={errorMessage}
          onSubmit={onSubmit}
          onCancel={onClose}
        />
      )}
    </FormDialog>
  )
}