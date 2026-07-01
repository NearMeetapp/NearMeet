"use client";

import { memo } from "react";
import { formatDistanceToNow } from "date-fns";

import { useActivityFeed } from "@/hooks/meeting/collaboration";
import type { ActivityEventType } from "@/types/collaboration.types";
import { cn } from "@/lib/utils";

const labels: Partial<Record<ActivityEventType, string>> = {
  participant_joined: "joined the meeting",
  participant_left: "left the meeting",
  camera_enabled: "turned camera on",
  camera_disabled: "turned camera off",
  mic_enabled: "unmuted",
  mic_disabled: "muted",
  screen_share_started: "started presenting",
  screen_share_stopped: "stopped presenting",
  host_promoted: "was promoted",
  moderator_promoted: "became a moderator",
  raised_hand: "raised hand",
  reaction: "sent a reaction",
  room_locked: "Room locked",
  room_unlocked: "Room unlocked",
  waiting_room_request: "requested to join",
  participant_admitted: "was admitted",
  participant_removed: "was removed",
};

export interface ActivityItemProps {
  type: ActivityEventType;
  actorName?: string;
  createdAt: string;
}

export const ActivityItem = memo(function ActivityItem({ type, actorName, createdAt }: ActivityItemProps) {
  const label = labels[type] ?? type;
  return (
    <li className="flex gap-2 text-xs text-muted-foreground">
      <time className="shrink-0 tabular-nums">{formatDistanceToNow(new Date(createdAt), { addSuffix: true })}</time>
      <span>
        {actorName ? <strong className="text-foreground">{actorName}</strong> : null}{" "}
        {label}
      </span>
    </li>
  );
});

export interface ActivityFeedProps {
  className?: string;
}

export const ActivityFeed = memo(function ActivityFeed({ className }: ActivityFeedProps) {
  const { events } = useActivityFeed();

  return (
    <div className={cn("flex h-full flex-col overflow-y-auto p-3", className)}>
      {events.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground">No activity yet</p>
      ) : (
        <ul className="space-y-2" aria-label="Meeting activity">
          {events.map((e) => (
            <ActivityItem
              key={e.id}
              type={e.type}
              actorName={e.actorName}
              createdAt={e.createdAt}
            />
          ))}
        </ul>
      )}
    </div>
  );
});

export function MeetingNotificationCenter() {
  return null;
}

export function ConnectionToast() {
  return null;
}
