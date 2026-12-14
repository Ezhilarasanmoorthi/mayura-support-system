import { z } from "zod";

export const updateStatusSchema = z.object({
  status: z.enum(["OPEN", "PENDING", "RESOLVED", "CLOSED"]),
});

export const updatePrioritySchema = z.object({
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
});

// A user id as text (for example "3") to assign, or null to unassign.
// The field must be present.
export const assignSchema = z.object({
  assigneeId: z.union([
    z.null(),
    z
      .string()
      .regex(/^\d{1,9}$/, "Invalid assignee")
      .transform((value) => Number(value)),
  ]),
});