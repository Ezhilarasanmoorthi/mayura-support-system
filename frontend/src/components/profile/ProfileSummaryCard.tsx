import { Card, CardContent } from '@/components/ui/card'
import type { User } from '@/types/user'
import { getInitials } from '@/utils/format'
import { ROLE_LABELS } from '@/utils/navigation'

export function ProfileSummaryCard({ user }: { user: User }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 text-center">
        <span
          aria-hidden="true"
          className="flex size-20 items-center justify-center rounded-full bg-primary text-2xl font-semibold text-primary-foreground"
        >
          {getInitials(user.name)}
        </span>
        <div className="min-w-0 space-y-1">
          <p className="break-words text-lg font-semibold">{user.name}</p>
          <p className="break-all text-sm text-muted-foreground">
            {user.email}
          </p>
        </div>
        <span className="inline-flex rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
          {ROLE_LABELS[user.role]}
        </span>
      </CardContent>
    </Card>
  )
}