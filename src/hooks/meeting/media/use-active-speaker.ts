"use client";

import { useEffect } from "react";
import { useParticipants, useSpeakingParticipants } from "@livekit/components-react";

import { useParticipantGridStore } from "@/stores/participant-grid.store";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";

export function useActiveSpeaker() {
  const speakers = useSpeakingParticipants();
  const participants = useParticipants();
  const setActiveSpeaker = useParticipantGridStore((s) => s.setActiveSpeaker);
  const setRoomActiveSpeaker = useMeetingRoomStore((s) => s.setActiveSpeaker);
  const activeSpeakerId = useParticipantGridStore((s) => s.activeSpeakerId);
  const lastSpeakerId = useParticipantGridStore((s) => s.lastSpeakerId);
  const speakerHistory = useParticipantGridStore((s) => s.speakerHistory);

  useEffect(() => {
    const current = speakers[0]?.identity ?? null;
    if (current) {
      setActiveSpeaker(current);
      setRoomActiveSpeaker(current);
    }
  }, [speakers, setActiveSpeaker, setRoomActiveSpeaker]);

  return {
    activeSpeakerId,
    lastSpeakerId,
    speakerHistory,
    speakingParticipants: speakers,
    participantCount: participants.length,
  };
}
