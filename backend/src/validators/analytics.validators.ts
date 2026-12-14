import { z } from "zod";

export const chatbotAnalyticsQuerySchema = z.object({
  // How many days back to look, including today.
  days: z.coerce.number().int().min(1).max(365).default(30),
});

export type ChatbotAnalyticsQuery = z.infer<typeof chatbotAnalyticsQuerySchema>;