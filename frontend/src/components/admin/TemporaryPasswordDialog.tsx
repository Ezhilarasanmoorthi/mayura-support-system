import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { toast } from 'sonner'
import { FormDialog } from '@/components/common/FormDialog'
import { Button } from '@/components/ui/button'

export interface CreatedCredentials {
  name: string
  email: string
  temporaryPassword: string
}

interface TemporaryPasswordDialogProps {
  credentials: CreatedCredentials | null
  onClose: () => void
}

// Shows the one-time password of a newly created account.
export function TemporaryPasswordDialog({
  credentials,
  onClose,
}: TemporaryPasswordDialogProps) {
  const [copied, setCopied] = useState(false)

  const handleClose = () => {
    setCopied(false)
    onClose()
  }

  const handleCopy = async () => {
    if (!credentials) return
    try {
      await navigator.clipboard.writeText(credentials.temporaryPassword)
      setCopied(true)
    } catch {
      toast.error('Could not copy. Select the password and copy it by hand.')
    }
  }

  return (
    <FormDialog
      open={credentials !== null}
      title="Account created"
      description={
        credentials
          ? `Share these sign-in details with ${credentials.name}.`
          : undefined
      }
      isBusy={false}
      onClose={handleClose}
    >
      {credentials && (
        <div className="space-y-4">
          <div className="rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm">
            This password is shown only once. Copy it now and send it to the
            user in a safe way. It cannot be shown again.
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Email</p>
            <p className="text-sm break-all">{credentials.email}</p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">
              Temporary password
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 rounded-md border bg-muted px-3 py-2 font-mono text-sm break-all select-all">
                {credentials.temporaryPassword}
              </code>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleCopy()}
              >
                {copied ? (
                  <Check className="size-4" />
                ) : (
                  <Copy className="size-4" />
                )}
                {copied ? 'Copied' : 'Copy'}
              </Button>
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="button" onClick={handleClose}>
              Done
            </Button>
          </div>
        </div>
      )}
    </FormDialog>
  )
}