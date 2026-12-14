import { useEffect, useRef, useState } from 'react'
import { Bot, RotateCcw, Trash2, TriangleAlert } from 'lucide-react'
import { ChatComposer } from '@/components/chat/ChatComposer'
import { ChatMessageBubble } from '@/components/chat/ChatMessageBubble'
import { SuggestedQuestions } from '@/components/chat/SuggestedQuestions'
import { TypingIndicator } from '@/components/chat/TypingIndicator'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { MockDataNotice } from '@/components/common/MockDataNotice'
import { Button } from '@/components/ui/button'
import { useChatAssistant } from '@/hooks/useChatAssistant'
import { isChatMockMode } from '@/services/chatService'

export function ChatWindow() {
  const { messages, isSending, hasUnanswered, errorMessage, send, retry, clear } =
    useChatAssistant()
  const [confirmClear, setConfirmClear] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Keep the newest message in view.
  useEffect(() => {
    const element = scrollRef.current
    if (!element) return
    element.scrollTo({ top: element.scrollHeight, behavior: 'smooth' })
  }, [messages.length, isSending, hasUnanswered])

  const isEmpty = messages.length === 0 && !isSending

  return (
    <div className="flex h-[calc(100dvh-6rem)] min-h-[30rem] flex-col overflow-hidden rounded-lg border bg-card sm:h-[calc(100dvh-7rem)]">
      <header className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Bot className="size-5" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold">
              AI support assistant
            </h1>
            <p className="truncate text-xs text-muted-foreground">
              Troubleshoot common problems
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setConfirmClear(true)}
          disabled={messages.length === 0 || isSending}
          aria-label="Clear conversation"
        >
          <Trash2 className="size-4" />
          <span className="hidden sm:inline">Clear</span>
        </Button>
      </header>

      {isChatMockMode && (
        <div className="border-b p-3">
          <MockDataNotice>
            Demo mode: replies are sample responses written in the app, not
            answers from the live assistant. Type /error to test the error
            state.
          </MockDataNotice>
        </div>
      )}

      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-label="Conversation"
        className="flex-1 space-y-4 overflow-y-auto p-4"
      >
        {isEmpty ? (
          <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <Bot className="size-6" />
            </span>
            <div className="space-y-1">
              <p className="font-medium">How can I help you today?</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Ask a question or pick one below. If I cannot solve it, I will
                point you to our support team.
              </p>
            </div>
            <SuggestedQuestions onSelect={send} disabled={isSending} />
          </div>
        ) : (
          messages.map((message) => (
            <ChatMessageBubble key={message.id} message={message} />
          ))
        )}

        {isSending && <TypingIndicator />}

        {hasUnanswered && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="flex items-start gap-2 text-destructive">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" />
              {errorMessage}
            </p>
            <Button variant="outline" size="sm" onClick={retry}>
              <RotateCcw className="size-4" />
              Retry
            </Button>
          </div>
        )}
      </div>

      <ChatComposer onSend={send} isSending={isSending} />

      <ConfirmDialog
        open={confirmClear}
        title="Clear this conversation?"
        description="All messages in this chat will be removed from this browser. This cannot be undone."
        confirmLabel="Clear conversation"
        destructive
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          clear()
          setConfirmClear(false)
        }}
      />
    </div>
  )
}