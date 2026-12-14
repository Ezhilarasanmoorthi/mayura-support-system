import type { ReactNode } from 'react'
import { Info } from 'lucide-react'

export function MockDataNotice({ children }: { children: ReactNode }) {
  return (
    <div
      role="note"
      className="flex items-start gap-2 rounded-md border border-dashed p-3 text-sm text-muted-foreground"
    >
      <Info className="mt-0.5 size-4 shrink-0" />
      <p>{children}</p>
    </div>
  )
}