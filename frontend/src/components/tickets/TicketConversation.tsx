import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Send } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { ErrorState } from '@/components/common/ErrorState'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useAddComment, useTicketComments } from '@/hooks/useTickets'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
import { formatDateTime } from '@/utils/format'
import { ROLE_LABELS } from '@/utils/navigation'
import { commentSchema } from '@/utils/ticketSchemas'
import type { CommentFormValues } from '@/utils/ticketSchemas'

interface TicketConversationProps {
  ticketId: string
  readOnly?: boolean
}

export function TicketConversation({
  ticketId,
  readOnly = false,
}: TicketConversationProps) {
  const user = useAuthStore((state) => state.user)
  const commentsQuery = useTicketComments(ticketId)
  const addComment = useAddComment(ticketId)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CommentFormValues>({
    resolver: zodResolver(commentSchema),
    defaultValues: { message: '' },
  })

  const onSubmit = (values: CommentFormValues) => {
    addComment.mutate(values.message, {
      onSuccess: () => reset(),
      onError: (error) => toast.error(error.message),
    })
  }

  const comments = commentsQuery.data ?? []

  return (
    <div className="space-y-4">
      <div className="max-h-96 space-y-3 overflow-y-auto">
        {commentsQuery.isPending && (
          <div className="space-y-3">
            <Skeleton className="h-16 w-3/4" />
            <Skeleton className="ml-auto h-16 w-3/4" />
          </div>
        )}

        {commentsQuery.isError && (
          <ErrorState
            title="Could not load messages"
            onRetry={() => commentsQuery.refetch()}
          />
        )}

        {!commentsQuery.isPending &&
          !commentsQuery.isError &&
          comments.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No messages yet. Start the conversation below.
            </p>
          )}

        {comments.map((comment) => {
          const isMine = comment.author.id === user?.id
          return (
            <div
              key={comment.id}
              className={cn('flex', isMine ? 'justify-end' : 'justify-start')}
            >
              <div
                className={cn(
                  'max-w-[85%] space-y-1 rounded-lg px-3 py-2 text-sm',
                  isMine
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-foreground',
                )}
              >
                <p className="text-xs font-medium opacity-80">
                  {isMine ? 'You' : comment.author.name} ·{' '}
                  {ROLE_LABELS[comment.authorRole]}
                </p>
                <p className="whitespace-pre-wrap break-words">
                  {comment.message}
                </p>
                <p className="text-[11px] opacity-70">
                  {formatDateTime(comment.createdAt)}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      {readOnly ? (
        <p className="rounded-md border border-dashed p-3 text-center text-sm text-muted-foreground">
          This ticket is closed, so new messages are disabled.
        </p>
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-2"
          noValidate
        >
          <Textarea
            placeholder="Write a message..."
            aria-label="Message"
            aria-invalid={!!errors.message}
            {...register('message')}
          />
          {errors.message && (
            <p className="text-sm text-destructive">{errors.message.message}</p>
          )}
          <div className="flex justify-end">
            <Button type="submit" disabled={addComment.isPending}>
              {addComment.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
              {addComment.isPending ? 'Sending...' : 'Send'}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}