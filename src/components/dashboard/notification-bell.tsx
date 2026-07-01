"use client";

import * as React from "react";
import Link from "next/link";
import { Bell, Check, X } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNotificationsQuery } from "@/hooks/queries/use-notifications-query";
import { apiFetch } from "@/lib/api/client";
import { queryKeys } from "@/lib/react-query/query-keys";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/utils/date";

import type { NotificationItem } from "@/types/dashboard.types";

interface NotificationBellProps {
  className?: string;
}

function filterByCategory(notifications: NotificationItem[], category: string) {
  if (category === "all") return notifications;
  if (category === "unread") return notifications.filter((n) => !n.read);
  const typeMap: Record<string, string[]> = {
    mentions: ["CHAT"],
    invites: ["INVITE"],
    reminders: ["REMINDER", "MEETING"],
    wallet: ["INFO"],
    system: ["ERROR", "WARNING", "SUCCESS", "INFO"],
  };
  const types = typeMap[category] ?? [];
  return notifications.filter((n) => types.includes(n.type));
}

export function NotificationBell({ className }: NotificationBellProps) {
  const { data: notifications = [], isLoading } = useNotificationsQuery();
  const queryClient = useQueryClient();
  const unreadCount = notifications.filter((n) => !n.read).length;

  const markRead = useMutation({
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

  const markAllRead = useMutation({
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

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn("relative", className)}
          aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0" align="end">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h4 className="font-semibold">Notifications</h4>
          <div className="flex gap-1">
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-auto py-1 text-xs"
                onClick={() => markAllRead.mutate()}
              >
                <Check className="mr-1 h-3 w-3" />
                Mark all read
              </Button>
            )}
            <Button variant="ghost" size="sm" className="h-auto py-1 text-xs" asChild>
              <Link href="/dashboard/notifications">View all</Link>
            </Button>
          </div>
        </div>
        <Tabs defaultValue="unread" className="w-full">
          <TabsList className="w-full justify-start rounded-none border-b bg-transparent px-2">
            <TabsTrigger value="unread" className="text-xs">Unread</TabsTrigger>
            <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
            <TabsTrigger value="invites" className="text-xs">Invites</TabsTrigger>
          </TabsList>
          {(["unread", "all", "invites"] as const).map((tab) => (
            <TabsContent key={tab} value={tab} className="mt-0">
              <ScrollArea className="h-[280px]">
                {isLoading ? (
                  <p className="p-6 text-center text-sm text-muted-foreground">Loading...</p>
                ) : filterByCategory(notifications, tab).length === 0 ? (
                  <p className="p-6 text-center text-sm text-muted-foreground">No notifications</p>
                ) : (
                  <ul role="list">
                    {filterByCategory(notifications, tab).slice(0, 10).map((n) => (
                      <li
                        key={n.id}
                        className={cn("border-b px-4 py-3 last:border-0", !n.read && "bg-primary/5")}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium">{n.title}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">{n.message}</p>
                            <time className="mt-1 block text-[10px] text-muted-foreground">
                              {formatDateTime(n.createdAt)}
                            </time>
                          </div>
                          {!n.read && (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label="Mark as read"
                              onClick={() => markRead.mutate(n.id)}
                            >
                              <Check className="h-3 w-3" />
                            </Button>
                          )}
                          <Button variant="ghost" size="icon-sm" aria-label="Dismiss" disabled>
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </ScrollArea>
            </TabsContent>
          ))}
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}
