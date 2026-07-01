const buckets = new Map<string, number[]>();

export interface ClientRateLimitConfig {
  max: number;
  windowMs: number;
}

export const COLLABORATION_RATE_LIMITS = {
  chat: { max: 30, windowMs: 60_000 },
  emoji: { max: 20, windowMs: 10_000 },
  raiseHand: { max: 10, windowMs: 60_000 },
  moderation: { max: 60, windowMs: 60_000 },
  typing: { max: 40, windowMs: 60_000 },
} as const satisfies Record<string, ClientRateLimitConfig>;

export function checkClientRateLimit(
  key: string,
  config: ClientRateLimitConfig,
): boolean {
  const now = Date.now();
  const windowStart = now - config.windowMs;
  const timestamps = (buckets.get(key) ?? []).filter((t) => t > windowStart);
  if (timestamps.length >= config.max) {
    buckets.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  buckets.set(key, timestamps);
  return true;
}

export function resetClientRateLimit(key?: string): void {
  if (key) buckets.delete(key);
  else buckets.clear();
}
