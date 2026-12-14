import rateLimit from "express-rate-limit";

// Allows 20 chat messages per user every minute. This runs after "authenticate".
export const chatRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  keyGenerator: (req) => `user-${req.auth?.userId ?? "unknown"}`,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      message: "You are sending messages too fast. Please wait a moment.",
    });
  },
});