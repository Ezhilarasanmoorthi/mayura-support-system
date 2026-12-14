import { Router } from "express";
import { clear, getMessages, postMessage } from "../controllers/chat.controller.js";
import { authenticate, requireRole } from "../middleware/auth.middleware.js";
import { chatRateLimiter } from "../middleware/chatRateLimiter.js";

export const chatRouter = Router();

// The AI assistant is for customers only.
chatRouter.use(authenticate, requireRole("CUSTOMER"));

chatRouter.get("/messages", getMessages);
chatRouter.post("/messages", chatRateLimiter, postMessage);
chatRouter.post("/clear", clear);