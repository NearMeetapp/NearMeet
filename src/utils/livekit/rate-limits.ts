export const LIVEKIT_RATE_LIMITS = {
  token: { max: 30, windowMs: 60_000 },
  roomCreate: { max: 20, windowMs: 60_000 },
  roomMutate: { max: 60, windowMs: 60_000 },
  recording: { max: 10, windowMs: 60_000 },
  participants: { max: 120, windowMs: 60_000 },
} as const;
