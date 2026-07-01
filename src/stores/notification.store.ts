import { create } from "zustand";
import { devtools } from "zustand/middleware";

import type { ActivityEvent, MeetingLiveNotification } from "@/types/collaboration.types";

interface NotificationStore {
  notifications: MeetingLiveNotification[];
  unreadCount: number;
  addNotification: (n: Omit<MeetingLiveNotification, "id" | "read">) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  reset: () => void;
}

interface ActivityStore {
  events: ActivityEvent[];
  addEvent: (event: Omit<ActivityEvent, "id">) => void;
  reset: () => void;
}

export const useNotificationStore = create<NotificationStore>()(
  devtools(
    (set) => ({
      notifications: [],
      unreadCount: 0,
      addNotification: (n) =>
        set(
          (state) => {
            const entry: MeetingLiveNotification = {
              ...n,
              id: crypto.randomUUID(),
              read: false,
            };
            return {
              notifications: [entry, ...state.notifications].slice(0, 50),
              unreadCount: state.unreadCount + 1,
            };
          },
          false,
          "notification/add",
        ),
      markRead: (id) =>
        set(
          (state) => {
            const notifications = state.notifications.map((n) =>
              n.id === id ? { ...n, read: true } : n,
            );
            return {
              notifications,
              unreadCount: notifications.filter((n) => !n.read).length,
            };
          },
          false,
          "notification/markRead",
        ),
      markAllRead: () =>
        set(
          (state) => ({
            notifications: state.notifications.map((n) => ({ ...n, read: true })),
            unreadCount: 0,
          }),
          false,
          "notification/markAllRead",
        ),
      reset: () => set({ notifications: [], unreadCount: 0 }, false, "notification/reset"),
    }),
    { name: "NotificationStore" },
  ),
);

export const useActivityStore = create<ActivityStore>()(
  devtools(
    (set) => ({
      events: [],
      addEvent: (event) =>
        set(
          (state) => ({
            events: [{ ...event, id: crypto.randomUUID() }, ...state.events].slice(0, 200),
          }),
          false,
          "activity/addEvent",
        ),
      reset: () => set({ events: [] }, false, "activity/reset"),
    }),
    { name: "ActivityStore" },
  ),
);
