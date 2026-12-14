import { env } from "../config/env.js";

const TIMEOUT_MS = 30_000;
const MAX_REPLY_LENGTH = 4000;

// Your chat bubble shows plain text, so remove the Markdown symbols.
function toPlainText(reply: string): string {
  return reply
    .replace(/^#{1,6}\s*/gm, "") // headings
    .replace(/\*\*(.+?)\*\*/g, "$1") // **bold**
    .replace(/__(.+?)__/g, "$1") // __bold__
    .replace(/`([^`]+)`/g, "$1") // `code`
    .replace(/^\s*[*-]\s+/gm, "• ") // bullet points
    .replace(/\*([^*\n]+)\*/g, "$1") // *italic*
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// Finds the reply text in the answer of the n8n workflow.
function readReply(data: unknown): string | null {
  const first: unknown = Array.isArray(data) ? data[0] : data;
  if (typeof first !== "object" || first === null) {
    return null;
  }

  const record = first as Record<string, unknown>;
  for (const key of ["reply", "output", "text"]) {
    const value = record[key];
    if (typeof value === "string" && value.trim() !== "") {
      return value;
    }
  }
  return null;
}

// Asks the n8n chatbot for a reply.
// Returns null when n8n is not set up or fails, so the caller can use the built-in rules.
// The URL and the key are never written to the log.
export async function askN8n(message: string, conversationId: number): Promise<string | null> {
  const url = env.N8N_CHAT_WEBHOOK_URL;
  if (!url) {
    return null;
  }

  const sessionId = `mayura-conv-${conversationId}`;

  try {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (env.N8N_CHAT_WEBHOOK_SECRET) {
      headers["X-Mayura-Key"] = env.N8N_CHAT_WEBHOOK_SECRET;
    }

    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        message,
        chatInput: message,
        sessionId,
        conversationId: sessionId,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
      console.error(`n8n chat answered with status ${response.status}. Using the built-in replies.`);
      return null;
    }

    const reply = readReply(await response.json());
    if (!reply) {
      console.error("n8n chat answer had no reply text. Using the built-in replies.");
      return null;
    }

    const text = toPlainText(reply);
    return text.length > MAX_REPLY_LENGTH ? text.slice(0, MAX_REPLY_LENGTH) : text;
  } catch (error) {
    const reason = error instanceof Error ? error.name : "unknown error";
    console.error(`n8n chat failed (${reason}). Using the built-in replies.`);
    return null;
  }
}