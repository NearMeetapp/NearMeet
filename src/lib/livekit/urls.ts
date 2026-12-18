/** Convert a LiveKit WebSocket URL to the HTTP URL used by the server SDK. */
export function wsUrlToHttpUrl(wsUrl: string): string {
  if (wsUrl.startsWith("wss://")) return `https://${wsUrl.slice(6)}`;
  if (wsUrl.startsWith("ws://")) return `http://${wsUrl.slice(5)}`;
  return wsUrl;
}

/** Accept https/http or wss/ws — RoomServiceClient requires http(s). */
export function toLiveKitHttpUrl(url: string): string {
  const trimmed = url.trim();
  if (trimmed.startsWith("wss://") || trimmed.startsWith("ws://")) {
    return wsUrlToHttpUrl(trimmed);
  }
  return trimmed;
}

export function resolveLiveKitHttpUrl(
  serverUrl?: string | null,
  wsUrl?: string | null,
): string {
  if (serverUrl?.trim()) return toLiveKitHttpUrl(serverUrl);
  if (wsUrl?.trim()) return wsUrlToHttpUrl(wsUrl.trim());
  return "http://localhost:7880";
}

export function resolveLiveKitWsUrl(wsUrl?: string | null): string {
  if (wsUrl?.trim()) {
    const trimmed = wsUrl.trim();
    if (trimmed.startsWith("https://")) return `wss://${trimmed.slice(8)}`;
    if (trimmed.startsWith("http://")) return `ws://${trimmed.slice(7)}`;
    return trimmed;
  }
  return "ws://localhost:7880";
}
