import { PageHeader } from '@/components/common/PageHeader'
import { ChangePasswordForm } from '@/components/profile/ChangePasswordForm'
import { PersonalDetailsForm } from '@/components/profile/PersonalDetailsForm'
import { ProfileSummaryCard } from '@/components/profile/ProfileSummaryCard'
import { useAuthStore } from '@/store/authStore'

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user)

  if (!user) return null

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Manage your personal details and password."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <ProfileSummaryCard user={user} />
        </div>
        <div className="space-y-6 lg:col-span-2">
          <PersonalDetailsForm user={user} />
          <ChangePasswordForm />
        </div>
      </div>
    </div>
  )
}