import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/services/notificationService'
import { useAuthStore } from '@/store/authStore'

export function useNotifications() {
  const userId = useAuthStore((state) => state.user?.id)
  const role = useAuthStore((state) => state.user?.role)

  return useQuery({
    queryKey: ['notifications', userId],
    queryFn: () => {
      if (!userId || !role) throw new Error('You must be signed in')
      return getNotifications(userId, role)
    },
        enabled: !!userId && !!role,
    refetchInterval: 30_000,
  })
}

export function useMarkNotificationRead() {
  const userId = useAuthStore((state) => state.user?.id)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (notificationId: string) => {
      if (!userId) throw new Error('You must be signed in')
      return markNotificationRead(userId, notificationId)
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })
}

export function useMarkAllNotificationsRead() {
  const userId = useAuthStore((state) => state.user?.id)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => {
      if (!userId) throw new Error('You must be signed in')
      return markAllNotificationsRead(userId)
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })
}