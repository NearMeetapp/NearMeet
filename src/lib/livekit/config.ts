import "server-only";

import { env } from "@/config/env";

import { resolveLiveKitHttpUrl, resolveLiveKitWsUrl } from "./urls";

export const livekitDefaults = {
  emptyTimeout: 300,
  departureTimeout: 60,
  maxParticipants: 100,
  tokenTtl: "2h" as const,
  cacheTtlMs: 30_000,
  healthCacheTtlMs: 15_000,
} as const;

const wsUrl = resolveLiveKitWsUrl(env.NEXT_PUBLIC_LIVEKIT_URL);

export const livekitEnv = {
  apiKey: env.LIVEKIT_API_KEY ?? "devkey",
  apiSecret: env.LIVEKIT_API_SECRET ?? "secret",
  serverUrl: resolveLiveKitHttpUrl(env.LIVEKIT_URL, wsUrl),
  wsUrl,
  webhookSecret: env.LIVEKIT_WEBHOOK_SECRET ?? "dev-webhook-secret-minimum-length",
  recording: {
    bucket: env.LIVEKIT_RECORDING_BUCKET ?? "nearmeet-recordings",
    region: env.LIVEKIT_RECORDING_REGION ?? "us-east-1",
    accessKey: env.LIVEKIT_RECORDING_ACCESS_KEY ?? "dev",
    secretKey: env.LIVEKIT_RECORDING_SECRET_KEY ?? "dev",
  },
  enableRecording: env.NEXT_PUBLIC_ENABLE_RECORDING,
  enableWaitingRoom: env.NEXT_PUBLIC_ENABLE_WAITING_ROOM,
} as const;

export type LivekitEnv = typeof livekitEnv;
