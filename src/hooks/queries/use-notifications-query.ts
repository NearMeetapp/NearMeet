"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { queryKeys } from "@/lib/react-query/query-keys";

import type { NotificationItem } from "@/types/dashboard.types";

export function useNotificationsQuery() {
  return useQuery({
    queryKey: queryKeys.notifications.list(),
    queryFn: () => apiFetch<NotificationItem[]>("/api/notifications"),
    refetchInterval: 60 * 1000,
  });
}

export function useUnreadNotificationsQuery() {
  return useQuery({
    queryKey: queryKeys.notifications.unread(),
    queryFn: () => apiFetch<NotificationItem[]>("/api/notifications?unread=true"),
    refetchInterval: 30 * 1000,
  });
}
