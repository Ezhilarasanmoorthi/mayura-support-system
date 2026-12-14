import { Router } from "express";
import { analyticsRouter } from "./analytics.routes.js";
import { authRouter } from "./auth.routes.js";
import { categoryRouter } from "./category.routes.js";
import { chatRouter } from "./chat.routes.js";
import { healthRouter } from "./health.routes.js";
import { notificationRouter } from "./notification.routes.js";
import { ticketRouter } from "./ticket.routes.js";
import { userRouter } from "./user.routes.js";

export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/tickets", ticketRouter);
apiRouter.use("/categories", categoryRouter);
apiRouter.use("/users", userRouter);
apiRouter.use("/notifications", notificationRouter);
apiRouter.use("/chat", chatRouter);
apiRouter.use("/analytics", analyticsRouter);