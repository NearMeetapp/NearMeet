"use client";

import { memo } from "react";
import { cn } from "@/lib/utils";
import type { MeetingConnectionState } from "@/types/meeting-room.types";

const STATUS_CONFIG: Record<
  MeetingConnectionState,
  { label: string; className: string; pulse?: boolean }
> = {
  connected: { label: "Connected", className: "bg-success text-success-foreground" },
  connecting: { label: "Connecting", className: "bg-warning/80 text-warning-foreground", pulse: true },
  reconnecting: { label: "Reconnecting", className: "bg-warning text-warning-foreground", pulse: true },
  signal_reconnecting: { label: "Reconnecting", className: "bg-warning text-warning-foreground", pulse: true },
  disconnected: { label: "Offline", className: "bg-muted text-muted-foreground" },
};

export const ConnectionIndicator = memo(function ConnectionIndicator({
  state,
  className,
}: {
  state: MeetingConnectionState;
  className?: string;
}) {
  const config = STATUS_CONFIG[state];
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium",
        config.className,
        className,
      )}
    >
      <span
        className={cn("h-1.5 w-1.5 rounded-full bg-current", config.pulse && "animate-pulse")}
        aria-hidden
      />
      {config.label}
    </span>
  );
});

export const LiveIndicator = memo(function LiveIndicator({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-destructive/15 px-2 py-0.5 text-xs font-semibold text-destructive",
        className,
      )}
    >
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-destructive" aria-hidden />
      LIVE
    </span>
  );
});

export const MeetingStatusBadge = memo(function MeetingStatusBadge({
  status,
  locked,
  className,
}: {
  status?: string | null;
  locked?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {status && (
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs capitalize text-muted-foreground">
          {status.toLowerCase()}
        </span>
      )}
      {locked && (
        <span className="rounded-full bg-warning/15 px-2 py-0.5 text-xs font-medium text-warning">
          Locked
        </span>
      )}
    </div>
  );
});
