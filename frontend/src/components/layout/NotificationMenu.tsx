import { useCallback, useRef, useState } from 'react'
import { Bell } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useDismiss } from '@/hooks/useDismiss'
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '@/hooks/useNotifications'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
import type { AppNotification } from '@/types/notification'
import { formatRelativeTime } from '@/utils/format'
import { getRoleBasePath } from '@/utils/navigation'

const MENU_ITEM_LIMIT = 5

export function NotificationMenu() {
  const role = useAuthStore((state) => state.user?.role)
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const close = useCallback(() => setOpen(false), [])
  useDismiss(containerRef, open, close)

  const { data, isPending, isError, refetch } = useNotifications()
  const markRead = useMarkNotificationRead()
  const markAllRead = useMarkAllNotificationsRead()

  const notifications = data ?? []
  const unreadCount = notifications.filter((item) => !item.read).length
  const latest = notifications.slice(0, MENU_ITEM_LIMIT)

  const handleSelect = (notification: AppNotification) => {
    if (!notification.read) {
      markRead.mutate(notification.id, {
        onError: (error) => toast.error(error.message),
      })
    }
    close()
    if (notification.link) navigate(notification.link)
  }

  const handleMarkAll = () => {
    markAllRead.mutate(undefined, {
      onError: (error) => toast.error(error.message),
    })
  }

  return (
    <div ref={containerRef} className="relative">
      <Button
        variant="outline"
        size="icon"
        onClick={() => setOpen((value) => !value)}
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} unread`
            : 'Notifications'
        }
        aria-expanded={open}
        className="relative"
      >
        <Bell className="size-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-4 text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </Button>

      {open && (
        <div className="fixed inset-x-4 top-16 z-50 rounded-lg border bg-popover text-popover-foreground shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <p className="text-sm font-semibold">Notifications</p>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                disabled={markAllRead.isPending}
                className="text-xs text-primary hover:underline disabled:opacity-50"
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {isPending && (
              <div className="space-y-3 p-4">
                {[0, 1, 2].map((item) => (
                  <div key={item} className="space-y-2">
                    <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                    <div className="h-3 w-full animate-pulse rounded bg-muted" />
                  </div>
                ))}
              </div>
            )}

            {isError && (
              <div className="space-y-2 p-4 text-center text-sm">
                <p className="text-destructive">Could not load notifications.</p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="text-primary hover:underline"
                >
                  Try again
                </button>
              </div>
            )}

            {!isPending && !isError && latest.length === 0 && (
              <p className="p-6 text-center text-sm text-muted-foreground">
                You are all caught up.
              </p>
            )}

            {latest.map((notification) => (
              <button
                key={notification.id}
                type="button"
                onClick={() => handleSelect(notification)}
                className="flex w-full gap-3 border-b px-4 py-3 text-left last:border-b-0 hover:bg-muted/50"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-1.5 size-2 shrink-0 rounded-full',
                    notification.read ? 'bg-transparent' : 'bg-primary',
                  )}
                />
                <span className="min-w-0 space-y-0.5">
                  <span
                    className={cn(
                      'block text-sm',
                      notification.read ? 'font-medium' : 'font-semibold',
                    )}
                  >
                    {notification.title}
                  </span>
                  <span className="block text-sm text-muted-foreground">
                    {notification.message}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {formatRelativeTime(notification.createdAt)}
                  </span>
                </span>
              </button>
            ))}
          </div>

          {role && (
            <div className="border-t p-2 text-center">
              <Link
                to={`${getRoleBasePath(role)}/notifications`}
                onClick={close}
                className="text-sm text-primary hover:underline"
              >
                View all notifications
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  )
}