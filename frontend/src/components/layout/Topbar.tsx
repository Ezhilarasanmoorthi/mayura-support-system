import { Menu } from 'lucide-react'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { NotificationMenu } from '@/components/layout/NotificationMenu'
import { UserMenu } from '@/components/layout/UserMenu'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/authStore'
import { ROLE_LABELS } from '@/utils/navigation'

interface TopbarProps {
  onMenuClick: () => void
}

export function Topbar({ onMenuClick }: TopbarProps) {
  const role = useAuthStore((state) => state.user?.role)

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-background/80 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="lg:hidden"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu className="size-4" />
        </Button>
        {role && (
          <span className="hidden text-sm font-medium text-muted-foreground sm:block">
            {ROLE_LABELS[role]} workspace
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <NotificationMenu />
        <UserMenu />
      </div>
    </header>
  )
}