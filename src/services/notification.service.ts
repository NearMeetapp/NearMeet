import "server-only";

import { prisma } from "@/lib/db";

import type { NotificationItem } from "@/types/dashboard.types";

function mapNotification(n: {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  href: string | null;
  createdAt: Date;
}): NotificationItem {
  return {
    id: n.id,
    type: n.type,
    title: n.title,
    message: n.message,
    read: n.read,
    href: n.href,
    createdAt: n.createdAt.toISOString(),
  };
}

export const notificationService = {
  async create(userId: string, title: string, message: string, href?: string) {
    const notification = await prisma.notification.create({
      data: { userId, title, message, href },
    });
    return mapNotification(notification);
  },

  async markAsRead(notificationId: string, userId: string) {
    await prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { read: true, readAt: new Date() },
    });
  },

  async markAllAsRead(userId: string) {
    await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true, readAt: new Date() },
    });
  },

  async listByUser(userId: string, unreadOnly = false): Promise<NotificationItem[]> {
    const notifications = await prisma.notification.findMany({
      where: { userId, deletedAt: null, ...(unreadOnly ? { read: false } : {}) },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return notifications.map(mapNotification);
  },

  async clearAll(userId: string) {
    await prisma.notification.updateMany({
      where: { userId, deletedAt: null },
      data: { deletedAt: new Date() },
    });
  },

  async remove(notificationId: string, userId: string) {
    await prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { deletedAt: new Date() },
    });
  },
};
