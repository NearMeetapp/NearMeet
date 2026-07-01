"use client";

import { useCallback } from "react";
import { useDataChannel, useLocalParticipant } from "@livekit/components-react";

import {
  LIVEKIT_DATA_MESSAGE_TYPES,
  LIVEKIT_DATA_TOPICS,
} from "@/lib/livekit/data-channels";
import { useReactionStore } from "@/stores/reaction.store";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import type { RaisedHandEntry } from "@/types/collaboration.types";
import {
  COLLABORATION_RATE_LIMITS,
  checkClientRateLimit,
} from "@/utils/collaboration/rate-limit";
import { notify } from "@/lib/toast";
import { parseDataEnvelope, useDataChannelPublisher } from "./use-data-channel";

export function useRaiseHandSync() {
  const meetingId = useMeetingRoomStore((s) => s.meetingId);
  const addRaisedHand = useReactionStore((s) => s.addRaisedHand);
  const removeRaisedHand = useReactionStore((s) => s.removeRaisedHand);

  useDataChannel(LIVEKIT_DATA_TOPICS.RAISE_HAND, (msg) => {
    const envelope = parseDataEnvelope<RaisedHandEntry | { identity: string }>(msg.payload);
    if (!envelope || envelope.meetingId !== meetingId) return;
    if (envelope.type === LIVEKIT_DATA_MESSAGE_TYPES.RAISE_HAND) {
      addRaisedHand(envelope.payload as RaisedHandEntry);
    } else {
      removeRaisedHand((envelope.payload as { identity: string }).identity);
    }
  });
}

export function useRaiseHand() {
  const { localParticipant } = useLocalParticipant();
  const raisedHands = useReactionStore((s) => s.raisedHands);
  const addRaisedHand = useReactionStore((s) => s.addRaisedHand);
  const removeRaisedHand = useReactionStore((s) => s.removeRaisedHand);
  const { publish, identity } = useDataChannelPublisher();
  const isRaised = raisedHands.some((h) => h.identity === identity);

  const raise = useCallback(async () => {
    if (!identity || !localParticipant) return;
    if (!checkClientRateLimit(`hand:${identity}`, COLLABORATION_RATE_LIMITS.raiseHand)) return;
    const entry: RaisedHandEntry = {
      identity,
      displayName: localParticipant.name || identity,
      raisedAt: new Date().toISOString(),
    };
    addRaisedHand(entry);
    await publish(LIVEKIT_DATA_TOPICS.RAISE_HAND, LIVEKIT_DATA_MESSAGE_TYPES.RAISE_HAND, entry);
    notify.meeting("Hand raised");
  }, [identity, localParticipant, addRaisedHand, publish]);

  const lower = useCallback(async () => {
    if (!identity) return;
    removeRaisedHand(identity);
    await publish(LIVEKIT_DATA_TOPICS.RAISE_HAND, LIVEKIT_DATA_MESSAGE_TYPES.LOWER_HAND, { identity });
  }, [identity, removeRaisedHand, publish]);

  const toggle = useCallback(() => {
    if (isRaised) void lower();
    else void raise();
  }, [isRaised, raise, lower]);

  return { isRaised, raise, lower, toggle, queue: raisedHands };
}
