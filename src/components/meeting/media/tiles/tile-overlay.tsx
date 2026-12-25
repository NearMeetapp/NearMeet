"use client";

import { memo } from "react";
import { MicOff, Pin, MonitorUp } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ConnectionQualityLevel } from "@/types/media.types";

export interface TileOverlayProps {
  name: string;
  isLocal?: boolean;
  isHost?: boolean;
  isModerator?: boolean;
  isMuted?: boolean;
  isCameraOff?: boolean;
  isScreenSharing?: boolean;
  isPinned?: boolean;
  isSpeaking?: boolean;
  isReconnecting?: boolean;
  quality?: ConnectionQualityLevel;
  onPin?: () => void;
  onCopyWallet?: () => void;
  walletAddress?: string;
  className?: string;
}

export const TileOverlay = memo(function TileOverlay({
  name,
  isLocal,
  isHost,
  isModerator,
  isMuted,
  isScreenSharing,
  isPinned,
  isSpeaking,
  isReconnecting,
  onPin,
  className,
}: TileOverlayProps) {
  return (
    <>
      {isSpeaking && (
        <div
          className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-success ring-offset-0 motion-reduce:ring-0"
          aria-hidden="true"
        />
      )}
      {isMuted && (
        <div
          className="absolute right-3 top-3 rounded-full bg-[#2c3a32]/85 p-1.5"
          aria-label="Muted"
        >
          <MicOff className="h-4 w-4 text-white" />
        </div>
      )}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 px-4 py-3",
          className,
        )}
      >
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
          <span className="truncate text-sm font-medium text-white">
            {name}
            {isLocal ? " (You)" : ""}
          </span>
          {isHost && (
            <Badge variant="default" className="h-5 px-1.5 text-[10px]">
              Host
            </Badge>
          )}
          {isModerator && (
            <Badge variant="outline" className="h-5 border-white/30 px-1.5 text-[10px] text-white">
              Mod
            </Badge>
          )}
          {isScreenSharing && (
            <Badge variant="secondary" className="h-5 gap-0.5 px-1.5 text-[10px]">
              <MonitorUp className="h-3 w-3" />
              Presenting
            </Badge>
          )}
          {isPinned && (
            <Badge variant="secondary" className="h-5 gap-0.5 px-1.5 text-[10px]">
              <Pin className="h-3 w-3" />
              Pinned
            </Badge>
          )}
          {isReconnecting && (
            <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">
              Reconnecting
            </Badge>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {onPin && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-white hover:bg-white/20"
              onClick={onPin}
              aria-label={isPinned ? "Unpin participant" : "Pin participant"}
            >
              <Pin className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>
    </>
  );
});
