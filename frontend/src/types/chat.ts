export type ChatSender = 'user' | 'bot'

// Frontend chat models only. The n8n request/response format is not assumed
// here; it is mapped inside src/services/chatWebhookAdapter.ts.
export interface ChatMessage {
  id: string
  sender: ChatSender
  content: string
  timestamp: string
  // When true, the assistant is suggesting that an employee should take over.
  suggestTicket?: boolean
}

export interface ChatRequest {
  message: string
  history: ChatMessage[]
  userId: string
}

export interface ChatReply {
  text: string
  suggestTicket?: boolean
}