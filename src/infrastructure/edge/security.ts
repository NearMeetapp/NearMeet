const buckets = new Map<string, { count: number; resetAt: number }>();

export function checkDistributedRateLimit(
  key: string,
  max: number,
  windowMs: number,
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || now > entry.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: max - 1 };
  }
  if (entry.count >= max) {
    return { allowed: false, remaining: 0 };
  }
  entry.count += 1;
  return { allowed: true, remaining: max - entry.count };
}

export function computeThreatScore(signals: { rateLimitHits?: number; botLike?: boolean; ipReputation?: number }) {
  let score = 0;
  if (signals.rateLimitHits) score += signals.rateLimitHits * 10;
  if (signals.botLike) score += 50;
  if (signals.ipReputation !== undefined) score += Math.max(0, 100 - signals.ipReputation);
  return Math.min(100, score);
}
