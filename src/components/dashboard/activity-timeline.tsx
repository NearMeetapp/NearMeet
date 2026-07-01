"use client";

import Link from "next/link";
import {
  Bot,
  CircleDot,
  LogIn,
  LogOut,
  Mail,
  Mic,
  Plus,
  Wallet,
} from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { LoadingState } from "@/components/common/loading-state";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/utils/date";

import type { ActivityItem } from "@/types/dashboard.types";

const iconMap: Record<ActivityItem["type"], React.ElementType> = {
  meeting_created: Plus,
  meeting_joined: LogIn,
  meeting_left: LogOut,
  wallet_connected: Wallet,
  invitation_sent: Mail,
  recording_finished: Mic,
  ai_summary_generated: Bot,
};

const colorMap: Record<ActivityItem["type"], string> = {
  meeting_created: "bg-primary/10 text-primary",
  meeting_joined: "bg-success/10 text-success",
  meeting_left: "bg-muted text-muted-foreground",
  wallet_connected: "bg-near/10 text-near",
  invitation_sent: "bg-warning/10 text-warning",
  recording_finished: "bg-destructive/10 text-destructive",
  ai_summary_generated: "bg-primary/10 text-primary",
};

interface ActivityTimelineProps {
  items: ActivityItem[];
  loading?: boolean;
  className?: string;
  limit?: number;
}

export function ActivityTimeline({ items, loading = false, className, limit }: ActivityTimelineProps) {
  if (loading) return <LoadingState variant="list" rows={4} className={className} />;

  const displayItems = limit ? items.slice(0, limit) : items;

  if (displayItems.length === 0) {
    return (
      <EmptyState
        icon={CircleDot}
        title="No recent activity"
        description="Your meeting and wallet activity will appear here."
        variant="glass"
        className={className}
      />
    );
  }

  return (
    <ol className={cn("relative space-y-0", className)} aria-label="Recent activity">
      {displayItems.map((item, i) => {
        const Icon = iconMap[item.type] ?? CircleDot;
        const isLast = i === displayItems.length - 1;

        const content = (
          <div className="flex gap-4 pb-6">
            <div className="relative flex flex-col items-center">
              <div className={cn("flex h-8 w-8 items-center justify-center rounded-full", colorMap[item.type])}>
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              {!isLast && <div className="absolute top-8 h-full w-px bg-border" aria-hidden="true" />}
            </div>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-sm font-medium">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.description}</p>
              <time className="mt-1 block text-[10px] text-muted-foreground" dateTime={item.occurredAt}>
                {formatDateTime(item.occurredAt)}
              </time>
            </div>
          </div>
        );

        return (
          <li key={item.id}>
            {item.href ? (
              <Link href={item.href} className="block rounded-lg transition-colors hover:bg-muted/50">
                {content}
              </Link>
            ) : (
              content
            )}
          </li>
        );
      })}
    </ol>
  );
}
