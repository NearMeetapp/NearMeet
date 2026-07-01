"use client";

import { useCallback } from "react";
import { useDataChannel, useLocalParticipant } from "@livekit/components-react";

import {
  LIVEKIT_DATA_MESSAGE_TYPES,
  LIVEKIT_DATA_TOPICS,
} from "@/lib/livekit/data-channels";
import { useReactionStore, REACTION_EMOJIS } from "@/stores/reaction.store";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import type { ReactionEmoji } from "@/types/collaboration.types";
import {
  COLLABORATION_RATE_LIMITS,
  checkClientRateLimit,
} from "@/utils/collaboration/rate-limit";
import { parseDataEnvelope, useDataChannelPublisher } from "./use-data-channel";

const REACTION_TTL_MS = 4000;

export function useEmojiReactionSync() {
  const meetingId = useMeetingRoomStore((s) => s.meetingId);
  const addReaction = useReactionStore((s) => s.addReaction);
  const removeReaction = useReactionStore((s) => s.removeReaction);

  useDataChannel(LIVEKIT_DATA_TOPICS.EMOJI, (msg) => {
    const envelope = parseDataEnvelope<{ emoji: ReactionEmoji; senderName: string }>(msg.payload);
    if (!envelope || envelope.meetingId !== meetingId) return;
    if (envelope.type !== LIVEKIT_DATA_MESSAGE_TYPES.EMOJI_REACTION) return;
    const id = crypto.randomUUID();
    addReaction({
      id,
      emoji: envelope.payload.emoji,
      senderIdentity: envelope.senderIdentity,
      senderName: envelope.payload.senderName,
      createdAt: envelope.sentAt,
    });
    setTimeout(() => removeReaction(id), REACTION_TTL_MS);
  });
}

export function useEmojiReaction() {
  const { publish, identity } = useDataChannelPublisher();
  const { localParticipant } = useLocalParticipant();
  const addReaction = useReactionStore((s) => s.addReaction);
  const removeReaction = useReactionStore((s) => s.removeReaction);
  const floatingReactions = useReactionStore((s) => s.floatingReactions);

  const sendReaction = useCallback(
    async (emoji: ReactionEmoji) => {
      if (!identity) return;
      if (!checkClientRateLimit(`emoji:${identity}`, COLLABORATION_RATE_LIMITS.emoji)) return;
      const senderName = localParticipant?.name || identity;
      await publish(LIVEKIT_DATA_TOPICS.EMOJI, LIVEKIT_DATA_MESSAGE_TYPES.EMOJI_REACTION, {
        emoji,
        senderName,
      });
      const id = crypto.randomUUID();
      addReaction({
        id,
        emoji,
        senderIdentity: identity,
        senderName,
        createdAt: new Date().toISOString(),
      });
      setTimeout(() => removeReaction(id), REACTION_TTL_MS);
    },
    [identity, localParticipant, publish, addReaction, removeReaction],
  );

  return { sendReaction, floatingReactions, emojis: REACTION_EMOJIS };
}
