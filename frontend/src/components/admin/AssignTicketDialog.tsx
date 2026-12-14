import { useState } from 'react'
import type { FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { FormDialog } from '@/components/common/FormDialog'
import { NativeSelect } from '@/components/common/NativeSelect'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import type { Ticket } from '@/types/ticket'
import type { ManagedUser, UserSummary } from '@/types/user'

interface AssigneeOption extends UserSummary {
  label: string
}

interface AssignFormProps {
  ticket: Ticket
  employees: ManagedUser[]
  isLoadingEmployees: boolean
  hasEmployeesError: boolean
  onRetryEmployees: () => void
  isSaving: boolean
  onSubmit: (assignee: UserSummary | null) => void
  onCancel: () => void
}

function AssignForm({
  ticket,
  employees,
  isLoadingEmployees,
  hasEmployeesError,
  onRetryEmployees,
  isSaving,
  onSubmit,
  onCancel,
}: AssignFormProps) {
  const [selectedId, setSelectedId] = useState(ticket.assignee?.id ?? '')

  const options: AssigneeOption[] = employees
    .filter((employee) => employee.active)
    .map((employee) => ({
      id: employee.id,
      name: employee.name,
      email: employee.email,
      label: employee.name,
    }))

  // Keep the current assignee selectable even if they are no longer active.
  const current = ticket.assignee
  if (current && !options.some((option) => option.id === current.id)) {
    options.unshift({
      id: current.id,
      name: current.name,
      email: current.email,
      label:
        isLoadingEmployees || hasEmployeesError
          ? current.name
          : `${current.name} (inactive)`,
    })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (selectedId === (ticket.assignee?.id ?? '')) {
      onCancel()
      return
    }
    const selected = options.find((option) => option.id === selectedId)
    onSubmit(
      selected
        ? { id: selected.id, name: selected.name, email: selected.email }
        : null,
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="assignee">Assignee</Label>
        <NativeSelect
          id="assignee"
          className="w-full"
          value={selectedId}
          disabled={isLoadingEmployees || isSaving}
          onChange={(event) => setSelectedId(event.target.value)}
        >
          <option value="">Unassigned</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
        {isLoadingEmployees && (
          <p className="text-xs text-muted-foreground">Loading employees...</p>
        )}
        {hasEmployeesError && (
          <p className="text-sm text-destructive">
            Could not load employees.{' '}
            <button
              type="button"
              onClick={onRetryEmployees}
              className="underline"
            >
              Retry
            </button>
          </p>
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
        <Button type="submit" disabled={isSaving || isLoadingEmployees}>
          {isSaving && <Loader2 className="size-4 animate-spin" />}
          {isSaving ? 'Saving...' : 'Save'}
        </Button>
      </div>
    </form>
  )
}

interface AssignTicketDialogProps {
  ticket: Ticket | null
  employees: ManagedUser[]
  isLoadingEmployees: boolean
  hasEmployeesError: boolean
  onRetryEmployees: () => void
  isSaving: boolean
  onSubmit: (assignee: UserSummary | null) => void
  onClose: () => void
}

export function AssignTicketDialog({
  ticket,
  employees,
  isLoadingEmployees,
  hasEmployeesError,
  onRetryEmployees,
  isSaving,
  onSubmit,
  onClose,
}: AssignTicketDialogProps) {
  return (
    <FormDialog
      open={ticket !== null}
      title="Assign ticket"
      description={ticket ? `${ticket.id}: ${ticket.title}` : undefined}
      isBusy={isSaving}
      onClose={onClose}
    >
      {ticket && (
        <AssignForm
          key={ticket.id}
          ticket={ticket}
          employees={employees}
          isLoadingEmployees={isLoadingEmployees}
          hasEmployeesError={hasEmployeesError}
          onRetryEmployees={onRetryEmployees}
          isSaving={isSaving}
          onSubmit={onSubmit}
          onCancel={onClose}
        />
      )}
    </FormDialog>
  )
}