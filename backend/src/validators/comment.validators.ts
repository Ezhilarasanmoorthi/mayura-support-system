import { z } from "zod";

export const commentSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Write a message first")
    .max(2000, "Message must be 2000 characters or fewer"),
});

export type CommentInput = z.infer<typeof commentSchema>;