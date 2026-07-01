"use client";

import { useMemo } from "react";
import { Track } from "livekit-client";

import { useParticipantGridStore } from "@/stores/participant-grid.store";
import type { LayoutViewMode } from "@/types/media.types";
import { useParticipantsMedia } from "./use-participants";

export function useVideoLayout() {
  const layoutMode = useParticipantGridStore((s) => s.layoutMode);
  const setLayoutMode = useParticipantGridStore((s) => s.setLayoutMode);
  const pinnedParticipantId = useParticipantGridStore((s) => s.pinnedParticipantId);
  const pinParticipant = useParticipantGridStore((s) => s.pinParticipant);
  const autoLayout = useParticipantGridStore((s) => s.autoLayout);
  const { tracks, gridConfig } = useParticipantsMedia();

  const pinnedTrack = useMemo(
    () => tracks.find((t) => t.participant?.identity === pinnedParticipantId),
    [tracks, pinnedParticipantId],
  );

  const switchLayout = (mode: LayoutViewMode) => setLayoutMode(mode);

  return {
    layoutMode,
    switchLayout,
    pinnedParticipantId,
    pinParticipant,
    pinnedTrack,
    autoLayout,
    gridConfig,
    tracks,
  };
}

export function useGalleryLayout() {
  const { layoutMode, tracks, gridConfig } = useVideoLayout();
  return { isGallery: layoutMode === "gallery", tracks, gridConfig };
}

export function useSpeakerLayout() {
  const { layoutMode, tracks, pinnedTrack } = useVideoLayout();
  const activeSpeaker = useParticipantGridStore((s) => s.activeSpeakerId);
  const mainTrack = useMemo(() => {
    if (pinnedTrack) return pinnedTrack;
    if (activeSpeaker) {
      return tracks.find((t) => t.participant?.identity === activeSpeaker);
    }
    return tracks.find((t) => t.source === Track.Source.ScreenShare) ?? tracks[0];
  }, [pinnedTrack, activeSpeaker, tracks]);

  return { isSpeaker: layoutMode === "speaker", mainTrack, tracks, activeSpeakerId: activeSpeaker };
}

export function useParticipantTile(identity: string) {
  const pinParticipant = useParticipantGridStore((s) => s.pinParticipant);
  const pinnedParticipantId = useParticipantGridStore((s) => s.pinnedParticipantId);
  const focusParticipant = useParticipantGridStore((s) => s.focusParticipant);
  const isPinned = pinnedParticipantId === identity;

  return {
    isPinned,
    pin: () => pinParticipant(isPinned ? null : identity),
    unpin: () => pinParticipant(null),
    focus: () => focusParticipant(identity),
  };
}
