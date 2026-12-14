import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/appError.js";
import type { ListNotificationsQuery } from "../validators/notification.validators.js";

// The shape your React app expects (id is a string).
export interface PublicNotification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  link?: string;
  createdAt: string;
}

function toPublicNotification(notification: {
  id: number;
  title: string;
  message: string;
  read: boolean;
  link: string | null;
  createdAt: Date;
}): PublicNotification {
  return {
    id: String(notification.id),
    title: notification.title,
    message: notification.message,
    read: notification.read,
    ...(notification.link ? { link: notification.link } : {}),
    createdAt: notification.createdAt.toISOString(),
  };
}

export interface NotificationListResult {
  notifications: PublicNotification[];
  unreadCount: number;
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

// Only the logged-in person's own notifications, newest first.
export async function listNotifications(
  userId: number,
  query: ListNotificationsQuery,
): Promise<NotificationListResult> {
  const where = { userId };

  const [rows, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      select: { id: true, title: true, message: true, read: true, link: true, createdAt: true },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { userId, read: false } }),
  ]);

  return {
    notifications: rows.map(toPublicNotification),
    unreadCount,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function markNotificationRead(userId: number, id: number): Promise<void> {
  // Same answer whether it does not exist or belongs to someone else.
  const existing = await prisma.notification.findFirst({
    where: { id, userId },
    select: { id: true },
  });
  if (!existing) {
    throw new AppError(404, "Notification not found");
  }

  await prisma.notification.updateMany({
    where: { id, userId, read: false },
    data: { read: true },
  });
}

export async function markAllNotificationsRead(userId: number): Promise<number> {
  const result = await prisma.notification.updateMany({
    where: { userId, read: false },
    data: { read: true },
  });
  return result.count;
}