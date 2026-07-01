"use client";

import { useEffect, useMemo } from "react";
import {
  useParticipants,
  useTracks,
  useLocalParticipant,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import type { TrackReferenceOrPlaceholder } from "@livekit/components-react";

import { useParticipantGridStore } from "@/stores/participant-grid.store";
import { calculateGridLayout, getTilesPerPage } from "@/utils/media/grid-layout";

function dedupeParticipantTracks(tracks: TrackReferenceOrPlaceholder[]): TrackReferenceOrPlaceholder[] {
  const byIdentity = new Map<string, TrackReferenceOrPlaceholder>();
  for (const track of tracks) {
    const id = track.participant?.identity;
    if (!id) continue;
    const existing = byIdentity.get(id);
    if (!existing) {
      byIdentity.set(id, track);
      continue;
    }
    if (track.source === Track.Source.ScreenShare) {
      byIdentity.set(id, track);
    }
  }
  return Array.from(byIdentity.values());
}

export function useParticipantsMedia() {
  const participants = useParticipants();
  const { localParticipant } = useLocalParticipant();
  const rawTracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: true },
    ],
    { onlySubscribed: false },
  );

  const tracks = useMemo(() => dedupeParticipantTracks(rawTracks), [rawTracks]);

  const setGridConfig = useParticipantGridStore((s) => s.setGridConfig);
  const currentPage = useParticipantGridStore((s) => s.currentPage);

  const gridConfig = useMemo(
    () => calculateGridLayout(participants.length || 1),
    [participants.length],
  );

  useEffect(() => {
    setGridConfig(gridConfig);
  }, [gridConfig, setGridConfig]);

  const perPage = getTilesPerPage(participants.length || 1);
  const pageStart = currentPage * perPage;
  const pagedTracks = tracks.slice(pageStart, pageStart + perPage);

  return {
    participants,
    localParticipant,
    tracks,
    pagedTracks,
    gridConfig,
    totalPages: Math.ceil(tracks.length / perPage) || 1,
  };
}

export { useParticipantsMedia as useParticipants };
