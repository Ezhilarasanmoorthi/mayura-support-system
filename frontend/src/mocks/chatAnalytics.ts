import type {
  ChatbotAnalytics,
  ChatbotTopic,
  ChatbotTrendPoint,
} from '@/types/analytics'
import { formatShortDate } from '@/utils/format'
import { DAY_MS, startOfDay } from '@/utils/reportRange'

// MOCK DATA: generated to test the layout. It is deterministic (no randomness)
// and does not represent real chatbot conversations.
const TOPIC_NAMES = ['Network', 'Hardware', 'Software', 'Account', 'Other']
const CONVERSATION_WEIGHTS = [0.32, 0.24, 0.2, 0.16, 0.08]
const ESCALATION_WEIGHTS = [0.2, 0.4, 0.25, 0.1, 0.05]

// Splits a total by weights; the last part absorbs rounding so parts add up.
function distribute(total: number, weights: number[]): number[] {
  const parts = weights.map((weight) => Math.round(total * weight))
  const usedByOthers = parts
    .slice(0, -1)
    .reduce((sum, part) => sum + part, 0)
  parts[parts.length - 1] = Math.max(0, total - usedByOthers)
  return parts
}

export function buildMockChatbotAnalytics(days: number): ChatbotAnalytics {
  const windowStart = startOfDay(Date.now()) - (days - 1) * DAY_MS

  const daily = Array.from({ length: days }, (_, index) => {
    const conversations = 14 + ((index * 7) % 11)
    const escalated = Math.round(conversations * (0.18 + ((index * 3) % 5) * 0.03))
    return { startMs: windowStart + index * DAY_MS, conversations, escalated }
  })

  const bucketDays = days <= 31 ? 1 : 7
  const trend: ChatbotTrendPoint[] = []
  for (let start = 0; start < days; start += bucketDays) {
    const slice = daily.slice(start, start + bucketDays)
    trend.push({
      label: formatShortDate(slice[0].startMs),
      conversations: slice.reduce((sum, day) => sum + day.conversations, 0),
      escalated: slice.reduce((sum, day) => sum + day.escalated, 0),
    })
  }

  const totalConversations = daily.reduce(
    (sum, day) => sum + day.conversations,
    0,
  )
  const escalatedToEmployee = daily.reduce((sum, day) => sum + day.escalated, 0)

  const topicConversations = distribute(totalConversations, CONVERSATION_WEIGHTS)
  const topicEscalations = distribute(escalatedToEmployee, ESCALATION_WEIGHTS)

  const topics: ChatbotTopic[] = TOPIC_NAMES.map((topic, index) => ({
    id: `topic-${index + 1}`,
    topic,
    conversations: topicConversations[index],
    escalated: Math.min(topicEscalations[index], topicConversations[index]),
  }))

  return {
    totalConversations,
    resolvedByBot: totalConversations - escalatedToEmployee,
    escalatedToEmployee,
    avgMessagesPerConversation: 6.2,
    trend,
    topics,
  }
}