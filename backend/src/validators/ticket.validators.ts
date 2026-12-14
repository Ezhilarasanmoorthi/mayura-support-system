import { z } from "zod";

export const createTicketSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Title must be at least 5 characters")
    .max(120, "Title must be 120 characters or fewer"),
  description: z
    .string()
    .trim()
    .min(10, "Describe the problem in at least 10 characters")
    .max(2000, "Description must be 2000 characters or fewer"),
  // The frontend sends ids as text, for example "6". We turn it into a number.
  categoryId: z
    .string()
     .regex(/^\d{1,9}$/, "Select a category")
    .transform((value) => Number(value)),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;