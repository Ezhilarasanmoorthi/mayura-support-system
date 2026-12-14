import type { ChatReply, ChatRequest } from '@/types/chat'

// The n8n webhook request and response format has not been provided, so none is
// assumed here. Until you fill in the two functions below and set this flag to
// true, the chat stays in demo mode and never calls the webhook, even when
// VITE_N8N_CHAT_WEBHOOK_URL is set.
export const CHAT_WEBHOOK_CONTRACT_READY: boolean = false

// TODO: map the frontend request to the body your n8n webhook expects.
export function buildChatRequestBody(request: ChatRequest): unknown {
  void request // unused until the webhook format is defined
  throw new Error(
    'The chat webhook request format is not defined yet. Edit src/services/chatWebhookAdapter.ts.',
  )
}


// TODO: map the webhook's response to a ChatReply ({ text, suggestTicket? }).
export function parseChatResponse(data: unknown): ChatReply {
  void data // unused until the webhook format is defined
  throw new Error(
    'The chat webhook response format is not defined yet. Edit src/services/chatWebhookAdapter.ts.',
  )
}