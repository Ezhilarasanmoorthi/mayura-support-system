import { z } from "zod";

export const categoryNameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Category name is required")
    .max(100, "Category name must be 100 characters or fewer"),
});

// A category id in the address, for example /api/categories/6
export const categoryIdSchema = z.string().regex(/^\d{1,9}$/);