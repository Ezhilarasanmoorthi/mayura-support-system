import { useMutation } from '@tanstack/react-query'
import { sendChatMessage, startNewChatConversation } from '@/services/chatService'
import { useAuthStore } from '@/store/authStore'
import { useChatStore } from '@/store/chatStore'
import type { ChatMessage } from '@/types/chat'
import { CHAT_MAX_MESSAGE_LENGTH } from '@/utils/chatConfig'

// A stable empty array keeps the store selector from returning a new value on
// every render.
const EMPTY_MESSAGES: ChatMessage[] = []

function createMessageId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `m-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

interface SendVariables {
  text: string
  history: ChatMessage[]
}

export function useChatAssistant() {
  const userId = useAuthStore((state) => state.user?.id ?? '')
  const messages = useChatStore(
    (state) => state.messagesByUser[userId] ?? EMPTY_MESSAGES,
  )
  const addMessage = useChatStore((state) => state.addMessage)
  const clearMessages = useChatStore((state) => state.clearMessages)

  const mutation = useMutation({
    mutationFn: ({ text, history }: SendVariables) =>
      sendChatMessage({ message: text, history, userId }),
    // Runs even if the page was left while waiting, so the reply is not lost.
    onSuccess: (reply) =>
      addMessage(userId, {
        id: createMessageId(),
        sender: 'bot',
        content: reply.text,
        timestamp: new Date().toISOString(),
        suggestTicket: reply.suggestTicket,
      }),
  })

  const lastMessage = messages[messages.length - 1]
  const isSending = mutation.isPending
  // The last message is the customer's and nothing is on its way back.
  const hasUnanswered = lastMessage?.sender === 'user' && !isSending
  const errorMessage = mutation.isError
    ? mutation.error.message
    : 'This message did not get a reply.'

  // Returns true when the message was accepted, so the input can clear itself.
  const send = (rawText: string): boolean => {
    const text = rawText.trim().slice(0, CHAT_MAX_MESSAGE_LENGTH)
    if (!userId || !text || isSending) return false

    addMessage(userId, {
      id: createMessageId(),
      sender: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    })
    mutation.mutate({ text, history: messages })
    return true
  }

  // Sends the unanswered message again without adding a duplicate bubble.
  const retry = () => {
    if (!userId || !hasUnanswered) return
    mutation.mutate({
      text: lastMessage.content,
      history: messages.slice(0, -1),
    })
  }

    const clear = () => {
    clearMessages(userId)
    mutation.reset()
    // Start a new conversation on the server. The old one stays saved for reports.
    void startNewChatConversation().catch(() => undefined)
  }
  return { messages, isSending, hasUnanswered, errorMessage, send, retry, clear }
}