import { describe, expect, it, beforeEach } from "vitest";

import { useChatStore } from "@/stores/chat.store";
import { useReactionStore } from "@/stores/reaction.store";
import { useModerationStore } from "@/stores/moderation.store";
import { useWaitingRoomStore } from "@/stores/waiting-room.store";
import { usePresenceStore } from "@/stores/presence.store";
import { useActivityStore, useNotificationStore } from "@/stores/notification.store";
import {
  encodeLiveKitDataMessage,
  decodeLiveKitDataMessage,
  LIVEKIT_DATA_TOPICS,
  LIVEKIT_DATA_MESSAGE_TYPES,
} from "@/lib/livekit/data-channels";
import { checkClientRateLimit, COLLABORATION_RATE_LIMITS } from "@/utils/collaboration/rate-limit";

describe("chat store", () => {
  beforeEach(() => useChatStore.getState().reset());

  it("adds messages and tracks unread", () => {
    useChatStore.getState().setIsAtBottom(false);
    useChatStore.getState().addMessage({
      id: "1",
      meetingId: "m1",
      senderIdentity: "a",
      senderName: "Alice",
      body: "Hello",
      sentAt: new Date().toISOString(),
      status: "sent",
    });
    expect(useChatStore.getState().messages).toHaveLength(1);
    expect(useChatStore.getState().unreadCount).toBe(1);
  });
});

describe("reaction store", () => {
  beforeEach(() => useReactionStore.getState().reset());

  it("queues raised hands by timestamp", () => {
    useReactionStore.getState().addRaisedHand({
      identity: "b",
      displayName: "Bob",
      raisedAt: "2026-01-02T00:00:00Z",
    });
    useReactionStore.getState().addRaisedHand({
      identity: "a",
      displayName: "Alice",
      raisedAt: "2026-01-01T00:00:00Z",
    });
    expect(useReactionStore.getState().raisedHands[0]?.identity).toBe("a");
  });
});

describe("data channels", () => {
  it("round-trips chat envelope", () => {
    const encoded = encodeLiveKitDataMessage(
      LIVEKIT_DATA_TOPICS.CHAT,
      LIVEKIT_DATA_MESSAGE_TYPES.CHAT_MESSAGE,
      "meeting-1",
      "user-1",
      { body: "Hi" },
    );
    const decoded = decodeLiveKitDataMessage<{ body: string }>(encoded);
    expect(decoded?.topic).toBe("chat");
    expect(decoded?.payload.body).toBe("Hi");
  });
});

describe("client rate limit", () => {
  it("blocks after max requests", () => {
    const key = "test-chat";
    const config = { max: 3, windowMs: 60_000 };
    expect(checkClientRateLimit(key, config)).toBe(true);
    expect(checkClientRateLimit(key, config)).toBe(true);
    expect(checkClientRateLimit(key, config)).toBe(true);
    expect(checkClientRateLimit(key, config)).toBe(false);
  });

  it("defines collaboration limits", () => {
    expect(COLLABORATION_RATE_LIMITS.chat.max).toBeGreaterThan(0);
  });
});

describe("collaboration stores reset", () => {
  it("resets moderation and waiting room", () => {
    useModerationStore.getState().setLocked(true);
    useWaitingRoomStore.getState().addToQueue({
      identity: "x",
      displayName: "X",
      joinedAt: new Date().toISOString(),
    });
    useModerationStore.getState().reset();
    useWaitingRoomStore.getState().reset();
    expect(useModerationStore.getState().isLocked).toBe(false);
    expect(useWaitingRoomStore.getState().queue).toHaveLength(0);
  });
});

describe("presence store", () => {
  beforeEach(() => usePresenceStore.getState().reset());

  it("tracks participant presence", () => {
    usePresenceStore.getState().setPresence("u1", "speaking");
    expect(usePresenceStore.getState().presences.u1?.status).toBe("speaking");
  });
});

describe("activity feed store", () => {
  beforeEach(() => {
    useActivityStore.getState().reset();
    useNotificationStore.getState().reset();
  });

  it("records activity events", () => {
    useActivityStore.getState().addEvent({
      type: "participant_joined",
      meetingId: "m1",
      actorName: "Alice",
      createdAt: new Date().toISOString(),
    });
    expect(useActivityStore.getState().events[0]?.type).toBe("participant_joined");
  });
});
