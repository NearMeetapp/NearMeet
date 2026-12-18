"use client";

import { memo } from "react";
import { cn } from "@/lib/utils";
import type { MeetingConnectionState } from "@/types/meeting-room.types";

const STATUS_CONFIG: Record<
  MeetingConnectionState,
  { label: string; className: string; pulse?: boolean }
> = {
  connected: { label: "Connected", className: "meeting-status-connected" },
  connecting: { label: "Connecting", className: "meeting-status-warn", pulse: true },
  reconnecting: { label: "Reconnecting", className: "meeting-status-warn", pulse: true },
  signal_reconnecting: { label: "Reconnecting", className: "meeting-status-warn", pulse: true },
  disconnected: { label: "Offline", className: "meeting-status-muted" },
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
      className={cn("meeting-status-pill", config.className, className)}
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
    <span className={cn("meeting-status-pill meeting-status-live", className)}>
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" aria-hidden />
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
        <span className="meeting-status-pill meeting-status-muted capitalize">
          {status.toLowerCase()}
        </span>
      )}
      {locked && <span className="meeting-status-pill meeting-status-warn">Locked</span>}
    </div>
  );
});
