import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(5000),
  FRONTEND_URL: z.string().min(1).default("http://localhost:5173"),
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters long"),
  JWT_EXPIRES_IN: z.string().min(1).default("1d"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  // Optional: the n8n chatbot. When they are missing, the built-in replies are used.
  N8N_CHAT_WEBHOOK_URL: z.string().trim().optional(),
  N8N_CHAT_WEBHOOK_SECRET: z.string().trim().optional(),
  // Optional: the email service used to send password reset emails.
  SMTP_HOST: z.string().trim().optional(),
  SMTP_PORT: z.string().trim().optional(),
  SMTP_USER: z.string().trim().optional(),
  SMTP_PASSWORD: z.string().trim().optional(),
  MAIL_FROM: z.string().trim().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid or missing environment variables in .env:");
  for (const issue of parsed.error.issues) {
    console.error(` - ${issue.path.join(".")}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = {
  ...parsed.data,
  // FRONTEND_URL may hold several addresses separated by commas.
  corsOrigins: parsed.data.FRONTEND_URL.split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0),
};