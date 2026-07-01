import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { InAppNotification, NotificationsStore } from "./types";

const MAX_NOTIFICATIONS = 50;

export const useNotificationsStore = create<NotificationsStore>()(
  devtools(
    (set) => ({
      notifications: [] as InAppNotification[],
      unreadCount: 0,

      addNotification: (notification) =>
        set(
          (state) => {
            const entry: InAppNotification = {
              ...notification,
              id: crypto.randomUUID(),
              createdAt: new Date(),
              read: false,
            };
            const notifications = [entry, ...state.notifications].slice(0, MAX_NOTIFICATIONS);
            return {
              notifications,
              unreadCount: state.unreadCount + 1,
            };
          },
          false,
          "notifications/addNotification",
        ),

      markAsRead: (id) =>
        set(
          (state) => {
            const notifications = state.notifications.map((n) =>
              n.id === id ? { ...n, read: true } : n,
            );
            const unreadCount = notifications.filter((n) => !n.read).length;
            return { notifications, unreadCount };
          },
          false,
          "notifications/markAsRead",
        ),

      markAllAsRead: () =>
        set(
          (state) => ({
            notifications: state.notifications.map((n) => ({ ...n, read: true })),
            unreadCount: 0,
          }),
          false,
          "notifications/markAllAsRead",
        ),

      removeNotification: (id) =>
        set(
          (state) => {
            const notifications = state.notifications.filter((n) => n.id !== id);
            return {
              notifications,
              unreadCount: notifications.filter((n) => !n.read).length,
            };
          },
          false,
          "notifications/removeNotification",
        ),

      clearAll: () => set({ notifications: [], unreadCount: 0 }, false, "notifications/clearAll"),
    }),
    { name: "NotificationsStore" },
  ),
);
