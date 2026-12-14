import type { ChatbotAnalytics } from '@/types/analytics'
import { apiClient } from '@/services/apiClient'
import { formatShortDate } from '@/utils/format'

interface ApiResponse<T> {
  success: boolean
  data: T
}

interface ApiTrendPoint {
  start: string
  conversations: number
  escalated: number
}

interface ApiChatbotAnalytics extends Omit<ChatbotAnalytics, 'trend'> {
  trend: ApiTrendPoint[]
}

// REAL IMPLEMENTATION: the numbers are calculated by the server from the saved
// chat conversations. The server sends the first day of each point, and the
// label is formatted here, the same way as the rest of the app.
export async function getChatbotAnalytics(
  days: number,
): Promise<ChatbotAnalytics> {
  const response = await apiClient.get<ApiResponse<ApiChatbotAnalytics>>(
    '/analytics/chatbot',
    { params: { days } },
  )
  const data = response.data.data

  return {
    ...data,
    trend: data.trend.map((point) => ({
      label: formatShortDate(new Date(point.start).getTime()),
      conversations: point.conversations,
      escalated: point.escalated,
    })),
  }
}