import "server-only";

import { getEmbeddingProvider, getVectorStore } from "@/lib/copilot/vector/factory";
import type { EmbeddingResult } from "@/lib/copilot/vector/types";

export const embeddingService = {
  async embed(text: string): Promise<EmbeddingResult> {
    return getEmbeddingProvider().embed(text);
  },

  async embedBatch(texts: string[]): Promise<EmbeddingResult[]> {
    if (texts.length === 0) return [];
    const batchSize = 32;
    const results: EmbeddingResult[] = [];
    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);
      const embedded = await getEmbeddingProvider().embedBatch(batch);
      results.push(...embedded);
    }
    return results;
  },

  async storeChunkEmbedding(
    chunkId: string,
    text: string,
    organizationId: string,
  ): Promise<void> {
    const { vector } = await this.embed(text);
    await getVectorStore().upsert(chunkId, vector, { organizationId });
  },
};
