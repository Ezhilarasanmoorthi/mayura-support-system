import { prisma } from "../config/prisma.js";

const TOPIC_NAMES = ["Network", "Hardware", "Software", "Account", "Other"] as const;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface ChatbotTrendPoint {
  // The first day of this point, as a date and time. The frontend formats it.
  start: string;
  conversations: number;
  escalated: number;
}

export interface ChatbotTopicStat {
  id: string;
  topic: string;
  conversations: number;
  escalated: number;
}

export interface ChatbotAnalytics {
  totalConversations: number;
  resolvedByBot: number;
  escalatedToEmployee: number;
  avgMessagesPerConversation: number;
  trend: ChatbotTrendPoint[];
  topics: ChatbotTopicStat[];
}

export async function getChatbotAnalytics(days: number): Promise<ChatbotAnalytics> {
  // The first day of the period, at midnight (server time).
  const now = new Date();
  const windowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1));

  // Only conversations where the customer wrote at least one message.
  const rows = await prisma.chatConversation.findMany({
    where: {
      createdAt: { gte: windowStart },
      messages: { some: { sender: "USER" } },
    },
    select: {
      createdAt: true,
      topic: true,
      escalated: true,
      _count: { select: { messages: true } },
    },
  });

  // One point per day for up to 31 days, otherwise one per week.
  const bucketDays = days <= 31 ? 1 : 7;
  const bucketCount = Math.ceil(days / bucketDays);
  const trend: ChatbotTrendPoint[] = Array.from({ length: bucketCount }, (_, index) => ({
    start: new Date(
      windowStart.getFullYear(),
      windowStart.getMonth(),
      windowStart.getDate() + index * bucketDays,
    ).toISOString(),
    conversations: 0,
    escalated: 0,
  }));

  const topicStats = new Map<string, { conversations: number; escalated: number }>(
    TOPIC_NAMES.map((name) => [name, { conversations: 0, escalated: 0 }]),
  );

  let escalatedTotal = 0;
  let messageTotal = 0;

  for (const row of rows) {
    const day = new Date(
      row.createdAt.getFullYear(),
      row.createdAt.getMonth(),
      row.createdAt.getDate(),
    );
    // Math.round keeps this correct on days where the clock changes.
    const dayIndex = Math.round((day.getTime() - windowStart.getTime()) / DAY_MS);
    const bucket = trend[Math.floor(dayIndex / bucketDays)];
    if (bucket) {
      bucket.conversations += 1;
      if (row.escalated) {
        bucket.escalated += 1;
      }
    }

    // A conversation with no topic counts as "Other".
    const topicName = row.topic && topicStats.has(row.topic) ? row.topic : "Other";
    const stat = topicStats.get(topicName);
    if (stat) {
      stat.conversations += 1;
      if (row.escalated) {
        stat.escalated += 1;
      }
    }

    if (row.escalated) {
      escalatedTotal += 1;
    }
    messageTotal += row._count.messages;
  }

  const total = rows.length;

  return {
    totalConversations: total,
    resolvedByBot: total - escalatedTotal,
    escalatedToEmployee: escalatedTotal,
    avgMessagesPerConversation: total > 0 ? Math.round((messageTotal / total) * 10) / 10 : 0,
    trend,
    topics: TOPIC_NAMES.map((name, index) => ({
      id: `topic-${index + 1}`,
      topic: name,
      conversations: topicStats.get(name)?.conversations ?? 0,
      escalated: topicStats.get(name)?.escalated ?? 0,
    })),
  };
}