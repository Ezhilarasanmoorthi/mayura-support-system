import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface FormDialogProps {
  open: boolean
  title: string
  description?: string
  isBusy?: boolean
  onClose: () => void
  children: ReactNode
}

export function FormDialog({
  open,
  title,
  description,
  isBusy = false,
  onClose,
  children,
}: FormDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault()
        if (!isBusy) onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !isBusy) onClose()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-lg border bg-popover p-0 text-popover-foreground shadow-lg backdrop:bg-black/50"
    >
      <div className="space-y-4 p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h2 className="text-base font-semibold">{title}</h2>
            {description && (
              <p className="text-sm text-muted-foreground">{description}</p>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            disabled={isBusy}
            aria-label="Close dialog"
          >
            <X className="size-4" />
          </Button>
        </div>
        {/* Children only mount while open, so form state resets on every open. */}
        {open && children}
      </div>
    </dialog>
  )
}