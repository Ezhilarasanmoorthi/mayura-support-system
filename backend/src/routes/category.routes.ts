import { Router } from "express";
import { create, getAll, remove, rename } from "../controllers/category.controller.js";
import { authenticate, requireRole } from "../middleware/auth.middleware.js";

export const categoryRouter = Router();

categoryRouter.use(authenticate);

// Any logged-in user needs the list (for example in the create-ticket form).
categoryRouter.get("/", getAll);

// Only admin changes categories.
categoryRouter.post("/", requireRole("ADMIN"), create);
categoryRouter.patch("/:id", requireRole("ADMIN"), rename);
categoryRouter.delete("/:id", requireRole("ADMIN"), remove);