import { Bot, CirclePlus, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { ChatMessage } from '@/types/chat'
import { formatMessageTime } from '@/utils/format'

interface ChatMessageBubbleProps {
  message: ChatMessage
}

export function ChatMessageBubble({ message }: ChatMessageBubbleProps) {
  const isUser = message.sender === 'user'

  return (
    <div
      className={cn('flex items-end gap-2', isUser ? 'flex-row-reverse' : 'flex-row')}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-full',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-accent text-accent-foreground',
        )}
      >
        {isUser ? <User className="size-4" /> : <Bot className="size-4" />}
      </span>

      <div
        className={cn(
          'flex max-w-[85%] flex-col gap-2 sm:max-w-[75%]',
          isUser ? 'items-end' : 'items-start',
        )}
      >
        <div
          className={cn(
            'rounded-2xl px-3 py-2 text-sm',
            isUser
              ? 'rounded-br-sm bg-primary text-primary-foreground'
              : 'rounded-bl-sm bg-muted text-foreground',
          )}
        >
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>

        {!isUser && message.suggestTicket && (
          <Button
            variant="outline"
            size="sm"
            render={<Link to="/customer/tickets/new" />}
          >
            <CirclePlus className="size-4" />
            Create a ticket
          </Button>
        )}

        <p className="text-[11px] text-muted-foreground">
          {isUser ? 'You' : 'Assistant'} · {formatMessageTime(message.timestamp)}
        </p>
      </div>
    </div>
  )
}