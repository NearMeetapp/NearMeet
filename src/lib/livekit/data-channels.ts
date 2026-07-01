import type { LiveKitDataChannelTopic } from "@/types/livekit.types";



export const LIVEKIT_DATA_TOPICS = {

  CHAT: "chat",

  EMOJI: "emoji",

  RAISE_HAND: "raise_hand",

  TYPING: "typing",

  POLLS: "polls",

  WHITEBOARD: "whiteboard",

  PRESENCE: "presence",

  AI: "ai",

  HOST_ACTIONS: "host_actions",

  PARTICIPANT_EVENTS: "participant_events",

  NOTIFICATIONS: "notifications",

  POLLS_PLACEHOLDER: "polls_placeholder",

  WHITEBOARD_PLACEHOLDER: "whiteboard_placeholder",

  FUTURE_AI_PLACEHOLDER: "future_ai_placeholder",

} as const satisfies Record<string, LiveKitDataChannelTopic>;



export const LIVEKIT_DATA_MESSAGE_TYPES = {

  CHAT_MESSAGE: "chat.message",

  CHAT_DELETE: "chat.delete",

  EMOJI_REACTION: "emoji.reaction",

  RAISE_HAND: "raise_hand.up",

  LOWER_HAND: "raise_hand.down",

  TYPING_START: "typing.start",

  TYPING_STOP: "typing.stop",

  POLL_CREATE: "poll.create",

  POLL_VOTE: "poll.vote",

  WHITEBOARD_UPDATE: "whiteboard.update",

  PRESENCE_UPDATE: "presence.update",

  AI_TRANSCRIPT: "ai.transcript",

  AI_SUMMARY: "ai.summary",

  HOST_ACTION: "host.action",

  PARTICIPANT_EVENT: "participant.event",

  NOTIFICATION: "notification.push",

} as const;



/** Reliable delivery for critical messages; lossy for high-frequency updates. */

export const DATA_CHANNEL_RELIABILITY: Partial<Record<LiveKitDataChannelTopic, boolean>> = {

  chat: true,

  raise_hand: true,

  host_actions: true,

  participant_events: true,

  notifications: true,

  emoji: false,

  typing: false,

  presence: false,

  polls: true,

  whiteboard: true,

  ai: true,

  polls_placeholder: false,

  whiteboard_placeholder: false,

  future_ai_placeholder: false,

};



export interface LiveKitDataEnvelope<T = unknown> {

  v: 1;

  type: string;

  topic: LiveKitDataChannelTopic;

  meetingId: string;

  senderIdentity: string;

  sentAt: string;

  payload: T;

}



export function encodeLiveKitDataMessage<T>(

  topic: LiveKitDataChannelTopic,

  type: string,

  meetingId: string,

  senderIdentity: string,

  payload: T,

): Uint8Array {

  const envelope: LiveKitDataEnvelope<T> = {

    v: 1,

    type,

    topic,

    meetingId,

    senderIdentity,

    sentAt: new Date().toISOString(),

    payload,

  };

  return new TextEncoder().encode(JSON.stringify(envelope));

}



export function decodeLiveKitDataMessage<T = unknown>(

  data: Uint8Array | string,

): LiveKitDataEnvelope<T> | null {

  try {

    const raw = typeof data === "string" ? data : new TextDecoder().decode(data);

    return JSON.parse(raw) as LiveKitDataEnvelope<T>;

  } catch {

    return null;

  }

}



export function isValidLiveKitDataTopic(topic: string): topic is LiveKitDataChannelTopic {

  return Object.values(LIVEKIT_DATA_TOPICS).includes(topic as LiveKitDataChannelTopic);

}



export function isReliableTopic(topic: LiveKitDataChannelTopic): boolean {

  return DATA_CHANNEL_RELIABILITY[topic] ?? true;

}

