import { LifeBuoy } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
import { NAV_ITEMS, ROLE_LABELS } from '@/utils/navigation'

interface SidebarProps {
  onNavigate?: () => void
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const role = useAuthStore((state) => state.user?.role)
  const { pathname } = useLocation()

  if (!role) return null

  const items = NAV_ITEMS[role]

  // A page under an item stays highlighted (e.g. /tickets/T-1001 under
  // "My Tickets"), but a more specific sibling (e.g. /tickets/new) wins.
  const isActive = (path: string) => {
    if (pathname === path) return true
    if (!pathname.startsWith(`${path}/`)) return false
    return !items.some(
      (other) =>
        other.path.length > path.length &&
        (pathname === other.path || pathname.startsWith(`${other.path}/`)),
    )
  }

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b px-4">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <LifeBuoy className="size-5" />
        </div>
        <span className="text-lg font-semibold">Mayura Support</span>
      </div>

      <nav
        aria-label="Main navigation"
        className="flex-1 space-y-1 overflow-y-auto p-3"
      >
        {items.map((item) => {
          const active = isActive(item.path)
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                active
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <item.icon className="size-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="shrink-0 border-t p-4 text-xs text-muted-foreground">
        Signed in as {ROLE_LABELS[role]}
      </div>
    </div>
  )
}