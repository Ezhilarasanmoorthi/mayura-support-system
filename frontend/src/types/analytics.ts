// Frontend models for MOCK chatbot analytics. Reconcile with real data once the
// chatbot is connected; no n8n request or response format is assumed here.
export type ChatbotTrendPoint = {
  label: string
  conversations: number
  escalated: number
}

export type ChatbotTopic = {
  id: string
  topic: string
  conversations: number
  escalated: number
}

export type ChatbotAnalytics = {
  totalConversations: number
  resolvedByBot: number
  escalatedToEmployee: number
  avgMessagesPerConversation: number
  trend: ChatbotTrendPoint[]
  topics: ChatbotTopic[]
}