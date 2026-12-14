import { prisma } from "../config/prisma.js";
import { askN8n } from "./chat.n8n.js";
import {
  generateReply,
  needsHuman,
  replySuggestsTicket,
  type BotReply,
} from "./chat.replies.js";

const MAX_HISTORY = 200;

// The shape your React chat window expects.
export interface PublicChatMessage {
  id: string;
  sender: "user" | "bot";
  content: string;
  timestamp: string;
  suggestTicket?: boolean;
}

export interface PublicChatReply {
  text: string;
  suggestTicket: boolean;
}

// The newest conversation of this customer. One is created on the first message.
async function getCurrentConversation(userId: number) {
  const latest = await prisma.chatConversation.findFirst({
    where: { userId },
    orderBy: { id: "desc" },
    select: { id: true, topic: true },
  });
  if (latest) {
    return latest;
  }
  return prisma.chatConversation.create({
    data: { userId },
    select: { id: true, topic: true },
  });
}

export async function getChatHistory(userId: number): Promise<PublicChatMessage[]> {
  const conversation = await prisma.chatConversation.findFirst({
    where: { userId },
    orderBy: { id: "desc" },
    select: { id: true },
  });
  if (!conversation) {
    return [];
  }

  // The newest messages, shown oldest first.
  const rows = await prisma.chatMessage.findMany({
    where: { conversationId: conversation.id },
    orderBy: { id: "desc" },
    take: MAX_HISTORY,
    select: { id: true, sender: true, content: true, suggestTicket: true, createdAt: true },
  });

  return rows.reverse().map((row) => ({
    id: String(row.id),
    sender: row.sender === "USER" ? ("user" as const) : ("bot" as const),
    content: row.content,
    timestamp: row.createdAt.toISOString(),
    ...(row.suggestTicket ? { suggestTicket: true } : {}),
  }));
}

export async function sendChatMessage(
  userId: number,
  text: string,
): Promise<PublicChatReply> {
  const conversation = await getCurrentConversation(userId);

  // The built-in rules give the topic, and the whole reply if n8n is not available.
  const rules = generateReply(text);

  // This can take a few seconds. It runs before the database transaction on purpose.
  const n8nText = await askN8n(text, conversation.id);

  const reply: BotReply = n8nText
    ? {
        text: n8nText,
        suggestTicket: needsHuman(text) || replySuggestsTicket(n8nText),
        topic: rules.topic,
      }
    : rules;

  // The question, the answer and the conversation details are saved together.
  await prisma.$transaction(async (tx) => {
    await tx.chatMessage.create({
      data: { conversationId: conversation.id, sender: "USER", content: text },
    });
    await tx.chatMessage.create({
      data: {
        conversationId: conversation.id,
        sender: "BOT",
        content: reply.text,
        suggestTicket: reply.suggestTicket,
      },
    });

    // Keep the first real topic. "escalated" stays true once a ticket was suggested.
    const needsTopic = conversation.topic === null || conversation.topic === "Other";
    await tx.chatConversation.update({
      where: { id: conversation.id },
      data: {
        ...(reply.topic && needsTopic ? { topic: reply.topic } : {}),
        ...(reply.suggestTicket ? { escalated: true } : {}),
        updatedAt: new Date(),
      },
    });
  });

  return { text: reply.text, suggestTicket: reply.suggestTicket };
}

// "Clear chat" starts a new conversation. The old one stays saved for reports.
export async function startNewConversation(userId: number): Promise<void> {
  const latest = await prisma.chatConversation.findFirst({
    where: { userId },
    orderBy: { id: "desc" },
    select: { id: true, _count: { select: { messages: true } } },
  });

  // Nothing to clear when there is no conversation or it is still empty.
  if (!latest || latest._count.messages === 0) {
    return;
  }

  await prisma.chatConversation.create({ data: { userId } });
}