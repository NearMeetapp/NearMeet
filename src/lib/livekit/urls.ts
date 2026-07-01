/** Convert a LiveKit WebSocket URL to the HTTP URL used by the server SDK. */
export function wsUrlToHttpUrl(wsUrl: string): string {
  if (wsUrl.startsWith("wss://")) return `https://${wsUrl.slice(6)}`;
  if (wsUrl.startsWith("ws://")) return `http://${wsUrl.slice(5)}`;
  return wsUrl;
}

export function resolveLiveKitHttpUrl(
  serverUrl?: string | null,
  wsUrl?: string | null,
): string {
  if (serverUrl?.trim()) return serverUrl.trim();
  if (wsUrl?.trim()) return wsUrlToHttpUrl(wsUrl.trim());
  return "http://localhost:7880";
}

export function resolveLiveKitWsUrl(wsUrl?: string | null): string {
  if (wsUrl?.trim()) return wsUrl.trim();
  return "ws://localhost:7880";
}
