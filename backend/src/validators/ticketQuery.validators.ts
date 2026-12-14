import { z } from "zod";

export const listTicketsQuerySchema = z.object({
  // Only used by employees: "assigned" (default) or "available".
  scope: z.enum(["assigned", "available"]).optional(),
  status: z.enum(["OPEN", "PENDING", "RESOLVED", "CLOSED"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  categoryId: z
    .string()
    .regex(/^\d{1,9}$/, "Invalid category")
    .transform((value) => Number(value))
    .optional(),
  search: z.string().trim().max(100, "Search text is too long").optional(),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type ListTicketsQuery = z.infer<typeof listTicketsQuerySchema>;

// A ticket id in the address, for example /api/tickets/5
export const ticketIdSchema = z.string().regex(/^\d{1,9}$/);