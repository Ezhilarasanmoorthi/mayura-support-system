import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { getHomePath } from '@/utils/roleRoutes'

export function PublicOnlyRoute() {
  const user = useAuthStore((state) => state.user)
  const token = useAuthStore((state) => state.token)

  if (token && user) {
    return <Navigate to={getHomePath(user.role)} replace />
  }

  return <Outlet />
}