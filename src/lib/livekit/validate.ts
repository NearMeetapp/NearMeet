import "server-only";

import { livekitEnv } from "./config";

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "::1"];

function isLocalUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return LOCAL_HOSTS.some((host) => lower.includes(host));
}

export function isLiveKitMisconfigured(): boolean {
  return (
    isLocalUrl(livekitEnv.serverUrl) ||
    isLocalUrl(livekitEnv.wsUrl) ||
    livekitEnv.apiKey === "devkey" ||
    livekitEnv.apiSecret === "secret"
  );
}

export function getLiveKitSetupMessage(): string {
  return (
    "LiveKit Cloud is not configured for production. In Vercel, set LIVEKIT_API_KEY, " +
    "LIVEKIT_API_SECRET, LIVEKIT_URL (https://…), and NEXT_PUBLIC_LIVEKIT_URL (wss://…). " +
    "Create a free project at https://cloud.livekit.io"
  );
}

export function assertLiveKitConfigured(): void {
  if (process.env.NODE_ENV !== "production") return;
  if (isLiveKitMisconfigured()) {
    throw new Error(getLiveKitSetupMessage());
  }
}

export function isLiveKitConnectionError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  const lower = message.toLowerCase();
  return (
    lower.includes("fetch failed") ||
    lower.includes("econnrefused") ||
    lower.includes("enotfound") ||
    lower.includes("network") ||
    lower.includes("connect")
  );
}
