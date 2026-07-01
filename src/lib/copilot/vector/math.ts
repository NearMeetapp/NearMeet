export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i]! * b[i]!;
    normA += a[i]! * a[i]!;
    normB += b[i]! * b[i]!;
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

export function deduplicateByContent<T extends { content: string; score: number }>(
  items: T[],
  threshold = 0.85,
): T[] {
  const result: T[] = [];
  for (const item of items) {
    const normalized = item.content.toLowerCase().slice(0, 200);
    const isDupe = result.some((existing) => {
      const existingNorm = existing.content.toLowerCase().slice(0, 200);
      const overlap = normalized.split(/\s+/).filter((w) => existingNorm.includes(w)).length;
      const ratio = overlap / Math.max(normalized.split(/\s+/).length, 1);
      return ratio >= threshold;
    });
    if (!isDupe) result.push(item);
  }
  return result;
}

export function rankChunks<T extends { score: number; chunkType?: string }>(
  items: T[],
): T[] {
  const typeBoost: Record<string, number> = {
    DECISION: 0.05,
    ACTION_ITEM: 0.04,
    SUMMARY: 0.03,
    TRANSCRIPT: 0.02,
  };
  return [...items].sort((a, b) => {
    const boostA = typeBoost[a.chunkType ?? ""] ?? 0;
    const boostB = typeBoost[b.chunkType ?? ""] ?? 0;
    return b.score + boostB - (a.score + boostA);
  });
}
