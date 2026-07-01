"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useNotificationsQuery } from "@/hooks/queries/use-notifications-query";
import { apiFetch } from "@/lib/api/client";
import { queryKeys } from "@/lib/react-query/query-keys";

import type { NotificationItem } from "@/types/dashboard.types";

export function useNotifications() {
  const queryClient = useQueryClient();
  const { data: notifications = [], isLoading, error, refetch } = useNotificationsQuery();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = useMutation({
    mutationFn: (id: string) =>
      apiFetch("/api/notifications", { method: "PATCH", body: JSON.stringify({ id }) }),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notifications.list() });
      const prev = queryClient.getQueryData<NotificationItem[]>(queryKeys.notifications.list());
      queryClient.setQueryData<NotificationItem[]>(
        queryKeys.notifications.list(),
        (old) => old?.map((n) => (n.id === id ? { ...n, read: true } : n)) ?? [],
      );
      return { prev };
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(queryKeys.notifications.list(), ctx.prev);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all }),
  });

  const markAllAsRead = useMutation({
    mutationFn: () =>
      apiFetch("/api/notifications", {
        method: "PATCH",
        body: JSON.stringify({ action: "markAllRead" }),
      }),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notifications.list() });
      const prev = queryClient.getQueryData<NotificationItem[]>(queryKeys.notifications.list());
      queryClient.setQueryData<NotificationItem[]>(
        queryKeys.notifications.list(),
        (old) => old?.map((n) => ({ ...n, read: true })) ?? [],
      );
      return { prev };
    },
    onError: (_err, _v, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(queryKeys.notifications.list(), ctx.prev);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all }),
  });

  const clearAll = useMutation({
    mutationFn: () =>
      apiFetch("/api/notifications", {
        method: "PATCH",
        body: JSON.stringify({ action: "clearAll" }),
      }),
    onSuccess: () => {
      queryClient.setQueryData<NotificationItem[]>(queryKeys.notifications.list(), []);
    },
  });

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    refetch,
    markAsRead: markAsRead.mutate,
    markAllAsRead: markAllAsRead.mutate,
    clearAll: clearAll.mutate,
  };
}
