import { resolveLiveKitWsUrl } from "@/lib/livekit/urls";

export const livekitPublicConfig = {
  wsUrl: resolveLiveKitWsUrl(process.env.NEXT_PUBLIC_LIVEKIT_URL),
  enableRecording: process.env.NEXT_PUBLIC_ENABLE_RECORDING !== "false",
  enableWaitingRoom: process.env.NEXT_PUBLIC_ENABLE_WAITING_ROOM !== "false",
} as const;

export type LivekitPublicConfig = typeof livekitPublicConfig;
