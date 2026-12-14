import type { ChatReply, ChatRequest } from '@/types/chat'
import { apiClient } from '@/services/apiClient'

// The assistant is now connected on the server, so the "demo mode" notice is off.
export const isChatMockMode = false

// The server waits up to 30 seconds for the AI assistant, so wait a little longer.
const CHAT_TIMEOUT_MS = 45_000

interface ApiResponse<T> {
  success: boolean
  data: T
}

// REAL IMPLEMENTATION: the server saves the conversation and asks the assistant.
// The history is kept on the server, so only the new message is sent.
export async function sendChatMessage(
  request: ChatRequest,
): Promise<ChatReply> {
  const response = await apiClient.post<ApiResponse<{ reply: ChatReply }>>(
    '/chat/messages',
    { message: request.message },
    { timeout: CHAT_TIMEOUT_MS },
  )
  return response.data.data.reply
}

// Starts a new conversation on the server. The old one is kept for reports.
export async function startNewChatConversation(): Promise<void> {
  await apiClient.post('/chat/clear')
}