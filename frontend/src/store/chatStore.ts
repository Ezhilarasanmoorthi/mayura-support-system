import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ChatMessage } from '@/types/chat'

const MAX_MESSAGES_PER_USER = 200

interface ChatState {
  messagesByUser: Record<string, ChatMessage[]>
  addMessage: (userId: string, message: ChatMessage) => void
  clearMessages: (userId: string) => void
}

// Conversation history is kept in this browser only (localStorage), per user.
export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      messagesByUser: {},
      addMessage: (userId, message) =>
        set((state) => ({
          messagesByUser: {
            ...state.messagesByUser,
            [userId]: [...(state.messagesByUser[userId] ?? []), message].slice(
              -MAX_MESSAGES_PER_USER,
            ),
          },
        })),
      clearMessages: (userId) =>
        set((state) => {
          const next = { ...state.messagesByUser }
          delete next[userId]
          return { messagesByUser: next }
        }),
    }),
    {
      name: 'mayura-chat',
      partialize: (state) => ({ messagesByUser: state.messagesByUser }),
    },
  ),
)