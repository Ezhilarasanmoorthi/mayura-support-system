import rateLimit from "express-rate-limit";

// 5 requests for a reset link per address every 15 minutes.
export const forgotPasswordRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many requests. Please try again in 15 minutes.",
    });
  },
});

// 10 attempts to set a new password per address every 15 minutes.
export const resetPasswordRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many attempts. Please try again in 15 minutes.",
    });
  },
});