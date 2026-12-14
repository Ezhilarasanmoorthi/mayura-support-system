import { z } from "zod";

export const listNotificationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type ListNotificationsQuery = z.infer<typeof listNotificationsQuerySchema>;

// A notification id in the address, for example /api/notifications/5/read
export const notificationIdSchema = z.string().regex(/^\d{1,9}$/);