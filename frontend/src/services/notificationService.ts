import type { Role } from '@/types/common'
import type { AppNotification } from '@/types/notification'
import { apiClient } from '@/services/apiClient'

// REAL IMPLEMENTATION: every function below calls the Node.js API.
// The server knows who is signed in from the login token, so the user id
// and role are not sent. They stay in the signatures so the hooks do not change.

interface ApiResponse<T> {
  success: boolean
  data: T
}

interface NotificationListData {
  notifications: AppNotification[]
  unreadCount: number
  pagination: { page: number; limit: number; total: number; totalPages: number }
}

const PAGE_SIZE = 100
const MAX_PAGES = 5

export async function getNotifications(
  userId: string,
  role: Role,
): Promise<AppNotification[]> {
  void userId
  void role

  const all: AppNotification[] = []
  let page = 1
  let totalPages = 1

  do {
    const response = await apiClient.get<ApiResponse<NotificationListData>>(
      '/notifications',
      { params: { page, limit: PAGE_SIZE } },
    )
    all.push(...response.data.data.notifications)
    totalPages = response.data.data.pagination.totalPages
    page += 1
  } while (page <= totalPages && page <= MAX_PAGES)

  return all
}

export async function markNotificationRead(
  userId: string,
  notificationId: string,
): Promise<void> {
  void userId
  await apiClient.patch(
    `/notifications/${encodeURIComponent(notificationId)}/read`,
  )
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  void userId
  await apiClient.post('/notifications/read-all')
}