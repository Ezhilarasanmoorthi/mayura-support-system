import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { FormDialog } from '@/components/common/FormDialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ManagedUser } from '@/types/user'
import { userSchema } from '@/utils/userSchemas'
import type { UserFormValues } from '@/utils/userSchemas'

export type UserFormTarget =
  | { mode: 'create' }
  | { mode: 'edit'; user: ManagedUser }

interface UserFormProps {
  target: UserFormTarget
  isSaving: boolean
  errorMessage?: string
  onSubmit: (values: UserFormValues) => void
  onCancel: () => void
}

function UserForm({
  target,
  isSaving,
  errorMessage,
  onSubmit,
  onCancel,
}: UserFormProps) {
  const defaults: UserFormValues =
    target.mode === 'edit'
      ? {
          name: target.user.name,
          email: target.user.email,
          phone: target.user.phone ?? '',
        }
      : { name: '', email: '', phone: '' }

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: defaults,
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
        <Label htmlFor="user-name">Full name</Label>
        <Input
          id="user-name"
          autoComplete="off"
          aria-invalid={!!errors.name}
          {...register('name')}
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="user-email">Email</Label>
        <Input
          id="user-email"
          type="email"
          autoComplete="off"
          aria-invalid={!!errors.email}
          {...register('email')}
        />
        {errors.email && (
          <p className="text-sm text-destructive">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="user-phone">Phone (optional)</Label>
        <Input
          id="user-phone"
          type="tel"
          autoComplete="off"
          aria-invalid={!!errors.phone}
          {...register('phone')}
        />
        {errors.phone && (
          <p className="text-sm text-destructive">{errors.phone.message}</p>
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

interface UserFormDialogProps {
  target: UserFormTarget | null
  roleLabel: string
  isSaving: boolean
  errorMessage?: string
  onSubmit: (values: UserFormValues) => void
  onClose: () => void
}

export function UserFormDialog({
  target,
  roleLabel,
  isSaving,
  errorMessage,
  onSubmit,
  onClose,
}: UserFormDialogProps) {
  const isEdit = target?.mode === 'edit'

  return (
    <FormDialog
      open={target !== null}
      title={isEdit ? `Edit ${roleLabel}` : `Add ${roleLabel}`}
      isBusy={isSaving}
      onClose={onClose}
    >
      {target && (
        <UserForm
          key={target.mode === 'edit' ? target.user.id : 'new'}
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