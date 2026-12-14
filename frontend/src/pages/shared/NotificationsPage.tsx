import { useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '@/hooks/useNotifications'
import { cn } from '@/lib/utils'
import { formatRelativeTime } from '@/utils/format'

type Filter = 'ALL' | 'UNREAD'

export default function NotificationsPage() {
  const { data, isPending, isError, error, refetch } = useNotifications()
  const markRead = useMarkNotificationRead()
  const markAllRead = useMarkAllNotificationsRead()
  const [filter, setFilter] = useState<Filter>('ALL')

  const notifications = data ?? []
  const unreadCount = notifications.filter((item) => !item.read).length
  const visible =
    filter === 'UNREAD'
      ? notifications.filter((item) => !item.read)
      : notifications

  const handleMarkRead = (notificationId: string) => {
    markRead.mutate(notificationId, {
      onError: (mutationError) => toast.error(mutationError.message),
    })
  }

  const handleMarkAll = () => {
    markAllRead.mutate(undefined, {
      onSuccess: () => toast.success('All notifications marked as read'),
      onError: (mutationError) => toast.error(mutationError.message),
    })
  }

  const filters: { value: Filter; label: string }[] = [
    { value: 'ALL', label: `All (${notifications.length})` },
    { value: 'UNREAD', label: `Unread (${unreadCount})` },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Updates about your tickets and activity."
        actions={
          <Button
            variant="outline"
            onClick={handleMarkAll}
            disabled={unreadCount === 0 || markAllRead.isPending}
          >
            <CheckCheck className="size-4" />
            Mark all as read
          </Button>
        }
      />

      <div
        role="group"
        aria-label="Filter notifications"
        className="inline-flex rounded-md border p-0.5"
      >
        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value)}
            className={cn(
              'rounded px-3 py-1.5 text-sm font-medium',
              filter === item.value
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border bg-card">
        {isPending && (
          <div className="space-y-3 p-4">
            {[0, 1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-16 w-full" />
            ))}
          </div>
        )}

        {isError && (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        )}

        {!isPending && !isError && visible.length === 0 && (
          <EmptyState
            icon={Bell}
            title={
              filter === 'UNREAD' ? 'No unread notifications' : 'No notifications'
            }
            description="You are all caught up."
          />
        )}

        {visible.length > 0 && (
          <ul className="divide-y">
            {visible.map((notification) => (
              <li key={notification.id} className="flex gap-3 px-4 py-4">
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-1.5 size-2 shrink-0 rounded-full',
                    notification.read ? 'bg-transparent' : 'bg-primary',
                  )}
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <p
                    className={cn(
                      'text-sm',
                      notification.read ? 'font-medium' : 'font-semibold',
                    )}
                  >
                    {notification.title}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {notification.message}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatRelativeTime(notification.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2 sm:flex-row sm:items-center">
                  {notification.link && (
                    <Link
                      to={notification.link}
                      onClick={() => {
                        if (!notification.read) handleMarkRead(notification.id)
                      }}
                      className="text-sm text-primary hover:underline"
                    >
                      View
                    </Link>
                  )}
                  {!notification.read && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={
                        markRead.isPending &&
                        markRead.variables === notification.id
                      }
                      onClick={() => handleMarkRead(notification.id)}
                    >
                      Mark as read
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}