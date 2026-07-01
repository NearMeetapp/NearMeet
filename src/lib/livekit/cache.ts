import "server-only";

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const store = new Map<string, CacheEntry<unknown>>();

export function cacheGet<T>(key: string): T | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.value as T;
}

export function cacheSet<T>(key: string, value: T, ttlMs: number): void {
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export function cacheDelete(key: string): void {
  store.delete(key);
}

export function cacheDeletePrefix(prefix: string): void {
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key);
  }
}

export function cacheClear(): void {
  store.clear();
}

export const livekitCacheKeys = {
  room: (meetingId: string) => `livekit:room:${meetingId}`,
  participants: (meetingId: string) => `livekit:participants:${meetingId}`,
  meetingStatus: (meetingId: string) => `livekit:meeting-status:${meetingId}`,
  health: () => "livekit:health",
  webhookLastReceived: () => "livekit:webhook:last",
} as const;

export function invalidateMeetingLiveKitCache(meetingId: string): void {
  cacheDelete(livekitCacheKeys.room(meetingId));
  cacheDelete(livekitCacheKeys.participants(meetingId));
  cacheDelete(livekitCacheKeys.meetingStatus(meetingId));
}
