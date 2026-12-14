import { Router } from "express";
import { list, readAll, readOne } from "../controllers/notification.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

export const notificationRouter = Router();

// Every route is about the logged-in person's own notifications.
notificationRouter.use(authenticate);

notificationRouter.get("/", list);
notificationRouter.post("/read-all", readAll);
notificationRouter.patch("/:id/read", readOne);