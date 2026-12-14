import { z } from "zod";

export const sendChatMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Write a message first")
    .max(1000, "Message must be 1000 characters or fewer"),
});

export type SendChatMessageInput = z.infer<typeof sendChatMessageSchema>;