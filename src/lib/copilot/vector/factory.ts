import "server-only";

import { MockEmbeddingProvider } from "@/lib/copilot/vector/mock-embedding.provider";
import { PostgresVectorStore } from "@/lib/copilot/vector/postgres-vector.store";
import type { EmbeddingProvider, VectorStore } from "@/lib/copilot/vector/types";

let embeddingProvider: EmbeddingProvider | null = null;
let vectorStore: VectorStore | null = null;

export function getEmbeddingProvider(): EmbeddingProvider {
  if (!embeddingProvider) {
    embeddingProvider = new MockEmbeddingProvider();
  }
  return embeddingProvider;
}

export function getVectorStore(): VectorStore {
  if (!vectorStore) {
    vectorStore = new PostgresVectorStore();
  }
  return vectorStore;
}
