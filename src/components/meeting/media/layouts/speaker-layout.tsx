"use client";

import { memo, useMemo } from "react";
import { Track } from "livekit-client";

import { useSpeakerLayout } from "@/hooks/meeting/media/use-video-layout";
import { cn } from "@/lib/utils";
import { ParticipantTile } from "../tiles/participant-tile";

export interface SpeakerLayoutProps {
  className?: string;
}

export const SpeakerLayout = memo(function SpeakerLayout({ className }: SpeakerLayoutProps) {
  const { mainTrack, tracks } = useSpeakerLayout();

  const filmstrip = useMemo(
    () =>
      tracks.filter(
        (t) =>
          t !== mainTrack &&
          t.source === Track.Source.Camera &&
          t.participant?.identity !== mainTrack?.participant?.identity,
      ),
    [tracks, mainTrack],
  );

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col gap-3 lg:flex-row", className)}>
      <div className="relative flex min-h-0 flex-1 items-center justify-center">
        {mainTrack ? (
          <ParticipantTile
            trackRef={mainTrack}
            className="aspect-video h-auto max-h-[calc(100dvh-11rem)] w-[min(100%,calc((100dvh-11rem)*16/9))]"
          />
        ) : (
          <div className="meeting-tile-off flex aspect-video max-h-[calc(100dvh-11rem)] w-[min(100%,calc((100dvh-11rem)*16/9))] items-center justify-center rounded-xl text-sm text-white/80">
            Waiting for others to join
          </div>
        )}
      </div>
      {filmstrip.length > 0 && (
        <div
          className="flex gap-2 overflow-x-auto pb-1 lg:w-48 lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:pb-0"
          role="list"
          aria-label="Other participants"
        >
          {filmstrip.map((trackRef) => (
            <ParticipantTile
              key={`${trackRef.participant?.identity}-${trackRef.source}`}
              trackRef={trackRef}
              className="min-w-[140px] shrink-0 lg:min-w-0"
            />
          ))}
        </div>
      )}
    </div>
  );
});
