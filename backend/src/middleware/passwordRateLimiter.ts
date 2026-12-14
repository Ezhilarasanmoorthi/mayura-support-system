import rateLimit from "express-rate-limit";

// Allows 5 failed attempts per user every 15 minutes.
// Successful changes are not counted. This runs after "authenticate".
export const changePasswordRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `user-${req.auth?.userId ?? "unknown"}`,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many attempts. Please try again in 15 minutes.",
    });
  },
});