import type { RequestHandler } from "express";
import { getChatbotAnalytics } from "../services/analytics.service.js";
import { chatbotAnalyticsQuerySchema } from "../validators/analytics.validators.js";

export const chatbot: RequestHandler = async (req, res) => {
  const { days } = chatbotAnalyticsQuerySchema.parse(req.query);
  const analytics = await getChatbotAnalytics(days);
  res.status(200).json({ success: true, data: analytics });
};