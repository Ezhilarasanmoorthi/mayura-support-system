import { Router } from "express";
import { chatbot } from "../controllers/analytics.controller.js";
import { authenticate, requireRole } from "../middleware/auth.middleware.js";

export const analyticsRouter = Router();

// Analytics are for admins only.
analyticsRouter.use(authenticate, requireRole("ADMIN"));

analyticsRouter.get("/chatbot", chatbot);