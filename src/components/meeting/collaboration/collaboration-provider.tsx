"use client";

import { memo, useEffect } from "react";
import { useRoomContext, useLocalParticipant } from "@livekit/components-react";
import type { Participant } from "livekit-client";
import { RoomEvent } from "livekit-client";

import { useReactionStore } from "@/stores/reaction.store";

import { useChatSync } from "@/hooks/meeting/collaboration/use-chat";
import { useRaiseHandSync } from "@/hooks/meeting/collaboration/use-raise-hand";
import { useEmojiReactionSync } from "@/hooks/meeting/collaboration/use-emoji-reaction";
import { usePresence } from "@/hooks/meeting/collaboration/use-participants-panel";
import { useActivityStore, useNotificationStore } from "@/stores/notification.store";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import { notify } from "@/lib/toast";
import { ReactionOverlay } from "./reactions/reaction-overlay";

/** Initializes all real-time collaboration data channels inside LiveKitRoom. */
export const CollaborationProvider = memo(function CollaborationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useChatSync();
  useRaiseHandSync();
  useEmojiReactionSync();
  usePresence();

  const room = useRoomContext();
  const meetingId = useMeetingRoomStore((s) => s.meetingId);
  const addActivity = useActivityStore((s) => s.addEvent);
  const addNotification = useNotificationStore((s) => s.addNotification);
  const { localParticipant } = useLocalParticipant();

  useEffect(() => {
    if (!room || !meetingId) return;

    const onConnected = (participant: Participant) => {
      if (participant.identity === localParticipant?.identity) return;
      const name = participant.name ?? participant.identity;
      addActivity({
        type: "participant_joined",
        meetingId,
        actorIdentity: participant.identity,
        actorName: name,
        createdAt: new Date().toISOString(),
      });
      addNotification({
        type: "participant_joined",
        title: "Participant joined",
        message: `${name} joined`,
        createdAt: new Date().toISOString(),
      });
      notify.meeting(`${name} joined the meeting`);
    };

    const onDisconnected = (participant: Participant) => {
      const name = participant.name ?? participant.identity;
      addActivity({
        type: "participant_left",
        meetingId,
        actorIdentity: participant.identity,
        actorName: name,
        createdAt: new Date().toISOString(),
      });
    };

    room.on(RoomEvent.ParticipantConnected, onConnected);
    room.on(RoomEvent.ParticipantDisconnected, onDisconnected);
    return () => {
      room.off(RoomEvent.ParticipantConnected, onConnected);
      room.off(RoomEvent.ParticipantDisconnected, onDisconnected);
    };
  }, [room, meetingId, localParticipant, addActivity, addNotification]);

  const floatingReactions = useReactionStore((s) => s.floatingReactions);

  return (
    <>
      {children}
      <ReactionOverlay reactions={floatingReactions} />
    </>
  );
});
