"use client";

import { memo, useEffect } from "react";
import { useConnectionState, useRoomContext } from "@livekit/components-react";
import { ConnectionState } from "livekit-client";

import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import { cn } from "@/lib/utils";

export interface NetworkBadgeProps {
  className?: string;
}

export const NetworkBadge = memo(function NetworkBadge({ className }: NetworkBadgeProps) {
  const room = useRoomContext();
  const connectionState = useConnectionState(room);
  const quality = useMeetingRoomStore((s) => s.networkMetrics.quality);
  const setNetworkMetrics = useMeetingRoomStore((s) => s.setNetworkMetrics);

  useEffect(() => {
    if (!room) return;
    const onStats = () => {
      setNetworkMetrics({
        quality: connectionState === ConnectionState.Connected ? "good" : "poor",
      });
    };
    onStats();
    const id = window.setInterval(onStats, 5000);
    return () => window.clearInterval(id);
  }, [room, connectionState, setNetworkMetrics]);

  const label =
    connectionState === ConnectionState.Reconnecting
      ? "Reconnecting"
      : connectionState === ConnectionState.Connected
        ? quality
        : connectionState;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-[10px] capitalize text-white",
        className,
      )}
      aria-live="polite"
      aria-label={`Network: ${label}`}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          connectionState === ConnectionState.Connected && "bg-success",
          connectionState === ConnectionState.Reconnecting && "bg-warning animate-pulse",
          connectionState !== ConnectionState.Connected &&
            connectionState !== ConnectionState.Reconnecting &&
            "bg-destructive",
        )}
      />
      {label}
    </span>
  );
});
