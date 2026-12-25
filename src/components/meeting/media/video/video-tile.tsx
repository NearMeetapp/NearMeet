"use client";

import { memo } from "react";
import { VideoTrack, type TrackReferenceOrPlaceholder } from "@livekit/components-react";

import { useMediaStore } from "@/stores/media.store";
import { cn } from "@/lib/utils";
import { MediaLoading } from "./media-loading";
import { VideoPlaceholder } from "./video-placeholder";

export interface VideoTileProps {
  trackRef: TrackReferenceOrPlaceholder;
  name: string;
  walletAddress?: string;
  isLocal?: boolean;
  isLoading?: boolean;
  className?: string;
}

export const VideoTile = memo(function VideoTile({
  trackRef,
  name,
  walletAddress,
  isLocal = false,
  isLoading = false,
  className,
}: VideoTileProps) {
  const mirrorLocal = useMediaStore((s) => s.mirrorLocal);
  const publication = trackRef.publication;
  const hasVideo = publication && !publication.isMuted && publication.track;

  if (isLoading) {
    return (
      <div
        className={cn("relative h-full w-full overflow-hidden rounded-xl bg-muted/20", className)}
      >
        <MediaLoading className="h-full" />
      </div>
    );
  }

  if (!hasVideo) {
    return (
      <div className={cn("relative h-full w-full overflow-hidden rounded-xl", className)}>
        <VideoPlaceholder
          name={name}
          walletAddress={walletAddress}
          size="lg"
          subtitle={isLocal ? "Your camera is off" : "Camera is off"}
        />
      </div>
    );
  }

  return (
    <div className={cn("relative h-full w-full overflow-hidden rounded-xl bg-black", className)}>
      <VideoTrack
        trackRef={trackRef}
        className={cn("h-full w-full object-cover", isLocal && mirrorLocal && "scale-x-[-1]")}
      />
    </div>
  );
});
