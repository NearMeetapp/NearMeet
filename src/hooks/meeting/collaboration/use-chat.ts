"use client";

import { useCallback, useMemo, useRef } from "react";
import { useDataChannel, useLocalParticipant } from "@livekit/components-react";

import {
  LIVEKIT_DATA_MESSAGE_TYPES,
  LIVEKIT_DATA_TOPICS,
} from "@/lib/livekit/data-channels";
import { useChatStore } from "@/stores/chat.store";
import type { ChatMessage } from "@/types/collaboration.types";
import {
  COLLABORATION_RATE_LIMITS,
  checkClientRateLimit,
} from "@/utils/collaboration/rate-limit";
import { parseDataEnvelope, useDataChannelPublisher } from "./use-data-channel";
import { notify } from "@/lib/toast";

interface ChatPayload {
  id: string;
  body: string;
  senderName: string;
  senderWallet?: string;
  mentions?: string[];
}

export function useChatMessages() {
  const messages = useChatStore((s) => s.messages);
  const searchQuery = useChatStore((s) => s.searchQuery);
  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return messages;
    const q = searchQuery.toLowerCase();
    return messages.filter(
      (m) => m.body.toLowerCase().includes(q) || m.senderName.toLowerCase().includes(q),
    );
  }, [messages, searchQuery]);
  return { messages: filtered, allMessages: messages };
}

export function useTypingIndicator() {
  const typingUsers = useChatStore((s) => s.typingUsers);
  const { publish, identity } = useDataChannelPublisher();
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sendTyping = useCallback(
    (isTyping: boolean) => {
      if (!identity) return;
      if (!checkClientRateLimit(`typing:${identity}`, COLLABORATION_RATE_LIMITS.typing)) return;
      void publish(
        LIVEKIT_DATA_TOPICS.TYPING,
        isTyping ? LIVEKIT_DATA_MESSAGE_TYPES.TYPING_START : LIVEKIT_DATA_MESSAGE_TYPES.TYPING_STOP,
        { identity },
      );
    },
    [publish, identity],
  );

  const onInputChange = useCallback(() => {
    sendTyping(true);
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => sendTyping(false), 2000);
  }, [sendTyping]);

  return { typingUsers, onInputChange, sendTyping };
}

export function useChatSync() {
  const { meetingId } = useDataChannelPublisher();
  const addMessage = useChatStore((s) => s.addMessage);
  const upsertTypingUser = useChatStore((s) => s.upsertTypingUser);
  const removeTypingUser = useChatStore((s) => s.removeTypingUser);

  useDataChannel(LIVEKIT_DATA_TOPICS.CHAT, (msg) => {
    const envelope = parseDataEnvelope<ChatPayload>(msg.payload);
    if (!envelope || envelope.meetingId !== meetingId) return;
    if (envelope.type !== LIVEKIT_DATA_MESSAGE_TYPES.CHAT_MESSAGE) return;
    const payload = envelope.payload;
    addMessage({
      id: payload.id,
      meetingId: envelope.meetingId,
      senderIdentity: envelope.senderIdentity,
      senderName: payload.senderName,
      senderWallet: payload.senderWallet,
      body: payload.body,
      sentAt: envelope.sentAt,
      status: "delivered",
      mentions: payload.mentions,
    });
  });

  useDataChannel(LIVEKIT_DATA_TOPICS.TYPING, (msg) => {
    const envelope = parseDataEnvelope<{ identity: string; name?: string }>(msg.payload);
    if (!envelope) return;
    if (envelope.type === LIVEKIT_DATA_MESSAGE_TYPES.TYPING_START) {
      upsertTypingUser({
        identity: envelope.senderIdentity,
        name: envelope.payload.name ?? envelope.senderIdentity,
        startedAt: envelope.sentAt,
      });
    } else {
      removeTypingUser(envelope.senderIdentity);
    }
  });

  return { meetingId };
}

export function useChat() {
  const { publish, identity, meetingId } = useDataChannelPublisher();
  const { localParticipant } = useLocalParticipant();
  const addMessage = useChatStore((s) => s.addMessage);
  const updateMessage = useChatStore((s) => s.updateMessage);
  const markAsRead = useChatStore((s) => s.markAsRead);
  const setSearchQuery = useChatStore((s) => s.setSearchQuery);
  const unreadCount = useChatStore((s) => s.unreadCount);
  const { onInputChange, typingUsers } = useTypingIndicator();

  const sendMessage = useCallback(
    async (body: string) => {
      if (!identity || !meetingId || !body.trim()) return;
      if (!checkClientRateLimit(`chat:${identity}`, COLLABORATION_RATE_LIMITS.chat)) {
        notify.warning("Slow down — message rate limit reached");
        return;
      }
      const id = crypto.randomUUID();
      const senderName = localParticipant?.name || localParticipant?.identity || "Guest";
      const mentions = body.match(/@[\w.-]+/g)?.map((m) => m.slice(1)) ?? [];
      const optimistic: ChatMessage = {
        id,
        meetingId,
        senderIdentity: identity,
        senderName,
        body: body.trim(),
        sentAt: new Date().toISOString(),
        status: "sending",
        mentions,
      };
      addMessage(optimistic);
      try {
        await publish(LIVEKIT_DATA_TOPICS.CHAT, LIVEKIT_DATA_MESSAGE_TYPES.CHAT_MESSAGE, {
          id,
          body: body.trim(),
          senderName,
          mentions,
        });
        updateMessage(id, { status: "sent" });
      } catch {
        updateMessage(id, { status: "failed" });
        notify.error("Failed to send message");
      }
    },
    [identity, meetingId, localParticipant, addMessage, updateMessage, publish],
  );

  const copyMessage = useCallback((body: string) => {
    void navigator.clipboard.writeText(body);
    notify.success("Message copied");
  }, []);

  return {
    sendMessage,
    copyMessage,
    markAsRead,
    setSearchQuery,
    unreadCount,
    onInputChange,
    typingUsers,
  };
}
