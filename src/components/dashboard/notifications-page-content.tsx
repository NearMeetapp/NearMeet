"use client";

import Link from "next/link";
import { Check, Trash2 } from "lucide-react";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNotifications } from "@/hooks/use-notifications";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/utils/date";

function NotificationList({ filter }: { filter: (type: string, read: boolean) => boolean }) {
  const { notifications, isLoading, markAsRead, markAllAsRead, clearAll } = useNotifications();
  const filtered = notifications.filter((n) => filter(n.type, n.read));

  if (isLoading) {
    return <p className="py-12 text-center text-muted-foreground">Loading...</p>;
  }

  if (filtered.length === 0) {
    return (
      <EmptyState
        title="No notifications"
        description="You're all caught up."
        className="py-8"
      />
    );
  }

  return (
    <ul className="divide-y" role="list">
      {filtered.map((n) => (
        <li
          key={n.id}
          className={cn("flex items-start justify-between gap-4 px-4 py-4", !n.read && "bg-primary/5")}
        >
          <div className="min-w-0 flex-1">
            <p className="font-medium">{n.title}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{n.message}</p>
            <time className="mt-1 block text-xs text-muted-foreground">{formatDateTime(n.createdAt)}</time>
            {n.href && (
              <Link href={n.href} className="mt-1 inline-block text-xs text-primary hover:underline">
                View details
              </Link>
            )}
          </div>
          {!n.read && (
            <Button variant="ghost" size="sm" onClick={() => markAsRead(n.id)}>
              <Check className="mr-1 h-3 w-3" />
              Mark read
            </Button>
          )}
        </li>
      ))}
      <li className="flex justify-end gap-2 px-4 py-3">
        <Button variant="outline" size="sm" onClick={() => markAllAsRead()}>
          Mark all read
        </Button>
        <Button variant="outline" size="sm" onClick={() => clearAll()}>
          <Trash2 className="mr-1 h-3 w-3" />
          Clear all
        </Button>
      </li>
    </ul>
  );
}

export function NotificationsPageContent() {
  return (
    <div className="page-container space-y-8 py-6 md:py-8">
      <DashboardHeader
        title="Notifications"
        description="Stay updated on meetings, invites, and system events"
      />

      <Card variant="glass">
        <CardContent className="p-0">
          <Tabs defaultValue="unread">
            <TabsList className="w-full justify-start rounded-none border-b bg-transparent px-4">
              <TabsTrigger value="unread">Unread</TabsTrigger>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="mentions">Mentions</TabsTrigger>
              <TabsTrigger value="invites">Invites</TabsTrigger>
              <TabsTrigger value="reminders">Reminders</TabsTrigger>
              <TabsTrigger value="wallet">Wallet</TabsTrigger>
              <TabsTrigger value="system">System</TabsTrigger>
            </TabsList>
            <TabsContent value="unread">
              <NotificationList filter={(_t, read) => !read} />
            </TabsContent>
            <TabsContent value="all">
              <NotificationList filter={() => true} />
            </TabsContent>
            <TabsContent value="mentions">
              <NotificationList filter={(t) => t === "CHAT"} />
            </TabsContent>
            <TabsContent value="invites">
              <NotificationList filter={(t) => t === "INVITE"} />
            </TabsContent>
            <TabsContent value="reminders">
              <NotificationList filter={(t) => t === "REMINDER" || t === "MEETING"} />
            </TabsContent>
            <TabsContent value="wallet">
              <NotificationList filter={(t) => t === "INFO"} />
            </TabsContent>
            <TabsContent value="system">
              <NotificationList filter={(t) => ["ERROR", "WARNING", "SUCCESS", "INFO"].includes(t)} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
