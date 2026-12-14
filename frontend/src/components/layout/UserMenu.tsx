import { useCallback, useRef, useState } from 'react'
import { ChevronDown, CircleUser, LogOut } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useDismiss } from '@/hooks/useDismiss'
import { useAuthStore } from '@/store/authStore'
import { getInitials } from '@/utils/format'
import { ROLE_LABELS, getRoleBasePath } from '@/utils/navigation'

export function UserMenu() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const clearSession = useAuthStore((state) => state.clearSession)
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const close = useCallback(() => setOpen(false), [])
  useDismiss(containerRef, open, close)

  if (!user) return null

  const handleLogout = () => {
    clearSession()
    toast.success('You have been signed out')
    navigate('/login', { replace: true })
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="User menu"
        className="flex items-center gap-2 rounded-md p-1 hover:bg-muted"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
          {getInitials(user.name)}
        </span>
        <span className="hidden max-w-32 truncate text-sm font-medium md:block">
          {user.name}
        </span>
        <ChevronDown className="hidden size-4 text-muted-foreground md:block" />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-60 rounded-lg border bg-popover text-popover-foreground shadow-lg">
          <div className="border-b px-4 py-3">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
            <p className="mt-1 text-xs font-medium text-primary">
              {ROLE_LABELS[user.role]}
            </p>
          </div>
          <div className="p-1">
            <Link
              to={`${getRoleBasePath(user.role)}/profile`}
              onClick={close}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted"
            >
              <CircleUser className="size-4" />
              Profile
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-destructive hover:bg-muted"
            >
              <LogOut className="size-4" />
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}