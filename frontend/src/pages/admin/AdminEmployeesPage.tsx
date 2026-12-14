import { ManageUsersView } from '@/components/admin/ManageUsersView'
import { useAllTickets } from '@/hooks/useAdminTickets'
import { useEmployees } from '@/hooks/useUsers'

export default function AdminEmployeesPage() {
  const employeesQuery = useEmployees()
  const ticketsQuery = useAllTickets()

  return (
    <ManageUsersView
      role="EMPLOYEE"
      users={employeesQuery.data ?? []}
      isLoading={employeesQuery.isPending}
      isError={employeesQuery.isError}
      errorMessage={employeesQuery.error?.message}
      onRetry={() => employeesQuery.refetch()}
      tickets={ticketsQuery.data}
    />
  )
}