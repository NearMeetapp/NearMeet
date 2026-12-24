"use client";

import { useEffect, useMemo } from "react";
import { useLocalParticipant, useParticipants } from "@livekit/components-react";
import { ConnectionQuality } from "livekit-client";

import { participantIsWaiting } from "@/utils/livekit/waiting-participant";
import { mapLiveKitQuality } from "@/utils/media/grid-layout";
import { useParticipantGridStore } from "@/stores/participant-grid.store";
import { useReactionStore } from "@/stores/reaction.store";
import { usePresenceStore } from "@/stores/presence.store";
import type { LiveKitParticipantMetadata } from "@/types/livekit.types";
import type { ParticipantPanelEntry, ParticipantPanelRole, PresenceStatus } from "@/types/collaboration.types";

function mapRole(role?: string): ParticipantPanelRole {
  if (role === "HOST") return "host";
  if (role === "MODERATOR") return "moderator";
  if (role === "GUEST") return "guest";
  if (role === "VIEWER") return "viewer";
  return "participant";
}

function parseMetadata(raw?: string): LiveKitParticipantMetadata | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as LiveKitParticipantMetadata;
  } catch {
    return null;
  }
}

export function useParticipantsPanel() {
  const participants = useParticipants();
  const { localParticipant } = useLocalParticipant();
  const pinnedId = useParticipantGridStore((s) => s.pinnedParticipantId);
  const searchQuery = useParticipantGridStore((s) => s.searchQuery);
  const sortBy = useParticipantGridStore((s) => s.sortBy);
  const raisedHands = useReactionStore((s) => s.raisedHands);

  const entries: ParticipantPanelEntry[] = useMemo(() => {
    return participants.map((p) => {
      const meta = parseMetadata(p.metadata);
      const isWaiting = participantIsWaiting(p);
      return {
        identity: p.identity,
        displayName: p.name || meta?.displayName || p.identity,
        walletAddress: meta?.walletAddress,
        role: mapRole(meta?.role),
        joinedAt: p.joinedAt ? new Date(Number(p.joinedAt)).toISOString() : undefined,
        isSpeaking: p.isSpeaking,
        isMuted: !p.isMicrophoneEnabled,
        isCameraOff: !p.isCameraEnabled,
        isScreenSharing: p.isScreenShareEnabled,
        isHandRaised: raisedHands.some((h) => h.identity === p.identity),
        isPinned: pinnedId === p.identity,
        connectionQuality: mapLiveKitQuality(p.connectionQuality),
        isLocal: p.isLocal,
        isInWaitingRoom: isWaiting,
      };
    });
  }, [participants, pinnedId, raisedHands]);

  const filtered = useMemo(() => {
    let list = entries;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (e) =>
          e.displayName.toLowerCase().includes(q) ||
          e.walletAddress?.toLowerCase().includes(q),
      );
    }
    return [...list].sort((a, b) => {
      if (sortBy === "role") {
        const order = { host: 0, moderator: 1, participant: 2, guest: 3, viewer: 4 };
        return order[a.role] - order[b.role];
      }
      if (sortBy === "joined") {
        return (a.joinedAt ?? "").localeCompare(b.joinedAt ?? "");
      }
      return a.displayName.localeCompare(b.displayName);
    });
  }, [entries, searchQuery, sortBy]);

  const waitingRoom = useMemo(() => filtered.filter((e) => e.isInWaitingRoom), [filtered]);
  const inMeeting = useMemo(() => filtered.filter((e) => !e.isInWaitingRoom), [filtered]);

  return {
    participants: inMeeting,
    waitingRoom,
    allParticipants: filtered,
    localParticipant,
    count: inMeeting.length,
  };
}

export function usePresence() {
  const presences = usePresenceStore((s) => s.presences);
  const participants = useParticipants();

  useEffect(() => {
    participants.forEach((p) => {
      let status: PresenceStatus = "online";
      if (p.connectionQuality === ConnectionQuality.Lost) status = "reconnecting";
      else if (p.connectionQuality === ConnectionQuality.Poor) status = "poor_connection";
      else if (p.isSpeaking) status = "speaking";
      else if (p.isScreenShareEnabled) status = "sharing";
      else if (!p.isMicrophoneEnabled) status = "muted";
      else if (!p.isCameraEnabled) status = "camera_off";
      else if (p.isCameraEnabled) status = "camera_on";
      usePresenceStore.getState().setPresence(p.identity, status);
    });
  }, [participants]);

  return { presences };
}

export function useParticipantSearch() {
  const setSearchQuery = useParticipantGridStore((s) => s.setSearchQuery);
  const setSortBy = useParticipantGridStore((s) => s.setSortBy);
  return { setSearchQuery, setSortBy };
}
