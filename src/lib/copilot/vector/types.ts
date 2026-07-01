export interface EmbeddingResult {
  vector: number[];
  model: string;
  dimensions: number;
  tokenCount?: number;
}

export interface VectorSearchHit {
  id: string;
  score: number;
  metadata?: Record<string, unknown>;
}

export interface EmbeddingProvider {
  readonly name: string;
  embed(text: string): Promise<EmbeddingResult>;
  embedBatch(texts: string[]): Promise<EmbeddingResult[]>;
}

export interface VectorStore {
  readonly name: string;
  upsert(id: string, vector: number[], metadata?: Record<string, unknown>): Promise<void>;
  search(vector: number[], limit: number, filter?: Record<string, unknown>): Promise<VectorSearchHit[]>;
  delete(id: string): Promise<void>;
}
