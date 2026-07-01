import type { EmbeddingProvider, EmbeddingResult } from "@/lib/copilot/vector/types";

const DIMENSIONS = 384;

function hashToVector(text: string): number[] {
  const vector = new Array<number>(DIMENSIONS).fill(0);
  const normalized = text.toLowerCase().trim();
  for (let i = 0; i < normalized.length; i++) {
    const code = normalized.charCodeAt(i);
    vector[i % DIMENSIONS]! += code / 255;
    vector[(i * 7 + 13) % DIMENSIONS]! += (code % 17) / 17;
  }
  const norm = Math.sqrt(vector.reduce((s, v) => s + v * v, 0)) || 1;
  return vector.map((v) => v / norm);
}

export class MockEmbeddingProvider implements EmbeddingProvider {
  readonly name = "mock";

  async embed(text: string): Promise<EmbeddingResult> {
    return {
      vector: hashToVector(text),
      model: "mock-embedding-v1",
      dimensions: DIMENSIONS,
      tokenCount: Math.ceil(text.length / 4),
    };
  }

  async embedBatch(texts: string[]): Promise<EmbeddingResult[]> {
    return Promise.all(texts.map((t) => this.embed(t)));
  }
}
