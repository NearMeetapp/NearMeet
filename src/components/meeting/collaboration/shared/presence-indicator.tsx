"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { PresenceStatus } from "@/types/collaboration.types";

const colors: Record<PresenceStatus, string> = {
  online: "bg-success",
  offline: "bg-muted-foreground",
  speaking: "bg-success animate-pulse",
  muted: "bg-warning",
  camera_on: "bg-primary",
  camera_off: "bg-muted-foreground",
  sharing: "bg-near",
  idle: "bg-muted-foreground",
  away: "bg-muted-foreground",
  reconnecting: "bg-warning animate-pulse",
  poor_connection: "bg-destructive",
};

export interface PresenceIndicatorProps {
  status: PresenceStatus;
  className?: string;
}

export const PresenceIndicator = memo(function PresenceIndicator({
  status,
  className,
}: PresenceIndicatorProps) {
  return (
    <span
      className={cn("inline-block h-2 w-2 rounded-full", colors[status], className)}
      aria-label={`Presence: ${status}`}
    />
  );
});

export interface TypingIndicatorProps {
  names: string[];
  className?: string;
}

export const TypingIndicator = memo(function TypingIndicator({ names, className }: TypingIndicatorProps) {
  if (names.length === 0) return null;
  const label =
    names.length === 1
      ? `${names[0]} is typing…`
      : `${names.slice(0, 2).join(", ")}${names.length > 2 ? " and others" : ""} are typing…`;

  return (
    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn("text-xs text-muted-foreground", className)}
      aria-live="polite"
    >
      {label}
    </motion.p>
  );
});
