import { Router } from "express";
import { create, list, setActive, update } from "../controllers/user.controller.js";
import { authenticate, requireRole } from "../middleware/auth.middleware.js";

export const userRouter = Router();

// Every user-management route is for admins only.
userRouter.use(authenticate, requireRole("ADMIN"));

userRouter.get("/", list);
userRouter.post("/", create);
userRouter.patch("/:id", update);
userRouter.patch("/:id/active", setActive);