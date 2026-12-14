import { useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { CHAT_MAX_MESSAGE_LENGTH } from '@/utils/chatConfig'

interface ChatComposerProps {
  // Returns true when the message was accepted.
  onSend: (text: string) => boolean
  isSending: boolean
}

export function ChatComposer({ onSend, isSending }: ChatComposerProps) {
  const [text, setText] = useState('')
  const canSend = text.trim().length > 0 && !isSending

  const submit = () => {
    if (!canSend) return
    if (onSend(text)) setText('')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submit()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="border-t p-3 sm:p-4">
      <div className="flex items-end gap-2">
        <Textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          maxLength={CHAT_MAX_MESSAGE_LENGTH}
          placeholder="Describe your problem..."
          aria-label="Message"
          className="max-h-32 min-h-10 resize-none"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!canSend}
          aria-label="Send message"
        >
          <Send className="size-4" />
        </Button>
      </div>
      <div className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground">
        <span>Enter to send, Shift+Enter for a new line</span>
        {text.length > CHAT_MAX_MESSAGE_LENGTH * 0.9 && (
          <span>
            {text.length}/{CHAT_MAX_MESSAGE_LENGTH}
          </span>
        )}
      </div>
    </form>
  )
}