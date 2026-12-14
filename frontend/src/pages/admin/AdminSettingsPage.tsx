import { Moon, Sun } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { MockDataNotice } from '@/components/common/MockDataNotice'
import { NativeSelect } from '@/components/common/NativeSelect'
import { PageHeader } from '@/components/common/PageHeader'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import {
  ROWS_PER_PAGE_OPTIONS,
  isRowsPerPage,
  useSettingsStore,
} from '@/store/settingsStore'
import { useThemeStore } from '@/store/themeStore'
import type { ThemeMode } from '@/types/common'

const THEME_OPTIONS: { value: ThemeMode; label: string; icon: LucideIcon }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
]

export default function AdminSettingsPage() {
  const theme = useThemeStore((state) => state.theme)
  const setTheme = useThemeStore((state) => state.setTheme)
  const rowsPerPage = useSettingsStore((state) => state.rowsPerPage)
  const setRowsPerPage = useSettingsStore((state) => state.setRowsPerPage)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Personalise how the app looks and behaves for you."
      />

      <MockDataNotice>
        These preferences are saved in this browser only. Organisation-wide
        settings need a backend and are not part of this app yet.
      </MockDataNotice>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Choose a light or dark theme.</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            role="group"
            aria-label="Theme"
            className="grid max-w-sm grid-cols-2 gap-3"
          >
            {THEME_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={theme === option.value}
                onClick={() => setTheme(option.value)}
                className={cn(
                  'flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium',
                  theme === option.value
                    ? 'border-primary bg-accent text-accent-foreground'
                    : 'hover:bg-muted',
                )}
              >
                <option.icon className="size-4" />
                {option.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tables</CardTitle>
          <CardDescription>
            How many rows each table shows per page.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-w-xs space-y-2">
            <Label htmlFor="rows-per-page">Rows per page</Label>
            <NativeSelect
              id="rows-per-page"
              className="w-full"
              value={rowsPerPage}
              onChange={(event) => {
                const value = Number(event.target.value)
                if (isRowsPerPage(value)) setRowsPerPage(value)
              }}
            >
              {ROWS_PER_PAGE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </NativeSelect>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}