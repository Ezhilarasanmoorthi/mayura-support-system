import { Bot } from 'lucide-react'

export function TypingIndicator() {
  return (
    <div role="status" className="flex items-end gap-2">
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground"
      >
        <Bot className="size-4" />
      </span>
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm bg-muted px-4 py-3">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            aria-hidden="true"
            className="size-1.5 animate-bounce rounded-full bg-muted-foreground"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
        <span className="sr-only">The assistant is typing</span>
      </div>
    </div>
  )
}