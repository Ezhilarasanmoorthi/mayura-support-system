import { useQuery } from '@tanstack/react-query'
import { getChatbotAnalytics } from '@/services/analyticsService'

export function useChatbotAnalytics(days: number) {
  return useQuery({
    queryKey: ['analytics', 'chatbot', days],
    queryFn: () => getChatbotAnalytics(days),
  })
}