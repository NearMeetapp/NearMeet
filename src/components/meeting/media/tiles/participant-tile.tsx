"use client";

import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  useIsMuted,
  useIsSpeaking,
  useParticipantInfo,
  type TrackReferenceOrPlaceholder,
} from "@livekit/components-react";
import { ConnectionQuality, Track } from "livekit-client";

import { SpeakingIndicator } from "@/components/meeting/speaking-indicator";
import { useConnectionQuality } from "@/hooks/meeting/media/use-connection-quality";
import { useParticipantTile } from "@/hooks/meeting/media/use-video-layout";
import { useMeetingStore } from "@/stores/meeting.store";
import { cn } from "@/lib/utils";
import { VideoTile } from "../video/video-tile";
import { TileOverlay } from "./tile-overlay";

export interface ParticipantTileProps {
  trackRef: TrackReferenceOrPlaceholder;
  className?: string;
}

export const ParticipantTile = memo(function ParticipantTile({
  trackRef,
  className,
}: ParticipantTileProps) {
  const participant = trackRef.participant;
  const identity = participant?.identity ?? "";
  const { name } = useParticipantInfo({ participant });
  const isSpeaking = useIsSpeaking(participant);
  const isMuted = useIsMuted({ source: Track.Source.Microphone, participant });
  const isCameraOff = useIsMuted({ source: Track.Source.Camera, participant });
  const isScreenSharing = trackRef.source === Track.Source.ScreenShare;
  const quality = useConnectionQuality(participant);
  const { isPinned, pin } = useParticipantTile(identity);
  const isHost = useMeetingStore((s) => s.isHost && Boolean(participant?.isLocal));
  const reduceMotion = useReducedMotion();

  const displayName = name || identity || "Guest";
  const isLocal = participant?.isLocal ?? false;
  const isReconnecting = participant?.connectionQuality === ConnectionQuality.Lost;

  return (
    <motion.div
      layout={!reduceMotion}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "relative aspect-video w-full overflow-hidden rounded-[22px] bg-white/[0.04] shadow-[0_16px_50px_hsl(0_0%_0%/0.28)] ring-1 ring-white/10",
        className,
      )}
      role="gridcell"
      aria-label={`${displayName}${isLocal ? ", you" : ""}${isSpeaking ? ", speaking" : ""}`}
    >
      <SpeakingIndicator isSpeaking={isSpeaking} className="h-full w-full rounded-xl">
        <VideoTile
          trackRef={trackRef}
          name={displayName}
          isLocal={isLocal}
          className="absolute inset-0 rounded-xl"
        />
      </SpeakingIndicator>
      <TileOverlay
        name={displayName}
        isLocal={isLocal}
        isHost={isHost}
        isMuted={isMuted}
        isCameraOff={isCameraOff}
        isScreenSharing={isScreenSharing}
        isPinned={isPinned}
        isSpeaking={isSpeaking}
        isReconnecting={isReconnecting}
        quality={quality}
        onPin={pin}
      />
    </motion.div>
  );
});

export const LocalParticipantTile = memo(function LocalParticipantTile(props: ParticipantTileProps) {
  return <ParticipantTile {...props} />;
});

export const RemoteParticipantTile = memo(function RemoteParticipantTile(props: ParticipantTileProps) {
  return <ParticipantTile {...props} />;
});
