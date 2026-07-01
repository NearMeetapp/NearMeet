"use client";

import { memo } from "react";
import { Mic, MicOff, Pin, Video, VideoOff, MonitorUp } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ConnectionQualityLevel } from "@/types/media.types";
import { QualityBadge } from "../connection/quality-badge";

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
  isCameraOff,
  isScreenSharing,
  isPinned,
  isSpeaking,
  isReconnecting,
  quality = "unknown",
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
        <div className="absolute inset-0 flex items-center justify-center bg-black/40" aria-hidden="true">
          <MicOff className="h-8 w-8 text-white/80" />
        </div>
      )}
      {isCameraOff && !isScreenSharing && (
        <div className="absolute right-2 top-2 rounded-full bg-black/50 p-1" aria-label="Camera off">
          <VideoOff className="h-3.5 w-3.5 text-white" />
        </div>
      )}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/70 to-transparent p-2 pt-8",
          className,
        )}
      >
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
          <span className="truncate text-xs font-medium text-white">{name}</span>
          {isLocal && (
            <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">
              You
            </Badge>
          )}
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
          {isMuted ? (
            <MicOff className="h-3.5 w-3.5 text-destructive" aria-label="Muted" />
          ) : (
            <Mic className="h-3.5 w-3.5 text-white/80" aria-label="Unmuted" />
          )}
          {!isCameraOff && <Video className="h-3.5 w-3.5 text-white/80" aria-label="Camera on" />}
          <QualityBadge quality={quality} compact />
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
