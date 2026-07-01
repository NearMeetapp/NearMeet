import "server-only";

import { prisma } from "@/lib/db";
import { cosineSimilarity } from "@/lib/copilot/vector/math";
import type { VectorSearchHit, VectorStore } from "@/lib/copilot/vector/types";

/** JSON-backed vector store; swap for pgvector when extension is available. */
export class PostgresVectorStore implements VectorStore {
  readonly name = "postgres";

  async upsert(id: string, vector: number[], metadata?: Record<string, unknown>): Promise<void> {
    const orgId = metadata?.organizationId as string | undefined;
    if (!orgId) return;

    const existing = await prisma.knowledgeEmbedding.findFirst({
      where: { chunkId: id },
    });

    if (existing) {
      await prisma.knowledgeEmbedding.update({
        where: { id: existing.id },
        data: { vector },
      });
      return;
    }

    const chunk = await prisma.knowledgeChunk.findUnique({ where: { id } });
    if (!chunk) return;

    await prisma.knowledgeEmbedding.create({
      data: {
        chunkId: id,
        provider: "MOCK",
        model: "mock-embedding-v1",
        dimensions: vector.length,
        vector,
      },
    });
  }

  async search(
    vector: number[],
    limit: number,
    filter?: Record<string, unknown>,
  ): Promise<VectorSearchHit[]> {
    const organizationId = filter?.organizationId as string | undefined;
    if (!organizationId) return [];

    const embeddings = await prisma.knowledgeEmbedding.findMany({
      where: {
        chunk: { organizationId },
      },
      include: {
        chunk: {
          include: { source: true },
        },
      },
      take: 500,
    });

    const hits: VectorSearchHit[] = embeddings.map((e) => {
      const stored = e.vector as number[];
      const score = cosineSimilarity(vector, stored);
      return {
        id: e.chunkId,
        score,
        metadata: {
          chunkType: e.chunk.chunkType,
          sourceId: e.chunk.sourceId,
          title: e.chunk.source.title,
          meetingId: e.chunk.source.meetingId,
          projectId: e.chunk.source.projectId,
          workspaceId: e.chunk.source.workspaceId,
          content: e.chunk.content,
          topics: e.chunk.topics,
          keywords: e.chunk.keywords,
        },
      };
    });

    return hits.sort((a, b) => b.score - a.score).slice(0, limit);
  }

  async delete(id: string): Promise<void> {
    await prisma.knowledgeEmbedding.deleteMany({ where: { chunkId: id } });
  }
}
