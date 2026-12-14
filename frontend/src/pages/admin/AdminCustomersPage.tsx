import { ManageUsersView } from '@/components/admin/ManageUsersView'
import { useAllTickets } from '@/hooks/useAdminTickets'
import { useCustomers } from '@/hooks/useUsers'

export default function AdminCustomersPage() {
  const customersQuery = useCustomers()
  const ticketsQuery = useAllTickets()

  return (
    <ManageUsersView
      role="CUSTOMER"
      users={customersQuery.data ?? []}
      isLoading={customersQuery.isPending}
      isError={customersQuery.isError}
      errorMessage={customersQuery.error?.message}
      onRetry={() => customersQuery.refetch()}
      tickets={ticketsQuery.data}
    />
  )
}