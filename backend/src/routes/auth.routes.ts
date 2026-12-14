import { Router } from "express";
import { login, me } from "../controllers/auth.controller.js";
import {
  forgotPassword,
  submitPasswordReset,
} from "../controllers/passwordReset.controller.js";
import { changeMyPassword, updateMyProfile } from "../controllers/profile.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { changePasswordRateLimiter } from "../middleware/passwordRateLimiter.js";
import { loginRateLimiter } from "../middleware/rateLimiter.js";
import {
  forgotPasswordRateLimiter,
  resetPasswordRateLimiter,
} from "../middleware/resetRateLimiters.js";

export const authRouter = Router();

authRouter.post("/login", loginRateLimiter, login);
authRouter.get("/me", authenticate, me);

// The logged-in person changes their own details.
authRouter.patch("/profile", authenticate, updateMyProfile);
authRouter.post("/change-password", authenticate, changePasswordRateLimiter, changeMyPassword);

// For someone who forgot their password (no login needed).
authRouter.post("/forgot-password", forgotPasswordRateLimiter, forgotPassword);
authRouter.post("/reset-password", resetPasswordRateLimiter, submitPasswordReset);