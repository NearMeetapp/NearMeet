"use client";

import { useCallback } from "react";
import { useLocalParticipant, useRoomContext } from "@livekit/components-react";
import { DataPacket_Kind } from "livekit-client";

import {
  decodeLiveKitDataMessage,
  encodeLiveKitDataMessage,
  isReliableTopic,
  type LiveKitDataEnvelope,
} from "@/lib/livekit/data-channels";
import type { LiveKitDataChannelTopic } from "@/types/livekit.types";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";

export function useDataChannelPublisher() {
  const room = useRoomContext();
  const { localParticipant } = useLocalParticipant();
  const meetingId = useMeetingRoomStore((s) => s.meetingId);

  const publish = useCallback(
    async <T>(topic: LiveKitDataChannelTopic, type: string, payload: T) => {
      if (!room || !localParticipant || !meetingId) return false;
      const data = encodeLiveKitDataMessage(
        topic,
        type,
        meetingId,
        localParticipant.identity,
        payload,
      );
      const reliable = isReliableTopic(topic);
      await localParticipant.publishData(data, {
        reliable,
        topic,
        destinationIdentities: [],
      });
      return true;
    },
    [room, localParticipant, meetingId],
  );

  return { publish, identity: localParticipant?.identity, meetingId };
}

export function parseDataEnvelope<T>(payload: Uint8Array): LiveKitDataEnvelope<T> | null {
  return decodeLiveKitDataMessage<T>(payload);
}

export { DataPacket_Kind };
