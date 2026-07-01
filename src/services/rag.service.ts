import "server-only";

import { getVectorStore } from "@/lib/copilot/vector/factory";
import { deduplicateByContent, rankChunks } from "@/lib/copilot/vector/math";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import { embeddingService } from "@/services/embedding.service";
import type { CopilotCitation, KnowledgeSearchResult, KnowledgeSearchScope } from "@/types/copilot.types";

const MAX_CONTEXT_CHARS = 12_000;

export const ragService = {
  async search(
    userId: string,
    organizationId: string,
    query: string,
    options: {
      scope?: KnowledgeSearchScope;
      meetingId?: string;
      projectId?: string;
      workspaceId?: string;
      limit?: number;
    } = {},
  ): Promise<KnowledgeSearchResult[]> {
    await requirePermission(userId, organizationId, PERMISSIONS.AI_USE);

    const limit = options.limit ?? 10;
    const { vector } = await embeddingService.embed(query);

    const filter: Record<string, unknown> = { organizationId };
    if (options.meetingId) filter.meetingId = options.meetingId;
    if (options.projectId) filter.projectId = options.projectId;
    if (options.workspaceId) filter.workspaceId = options.workspaceId;

    const hits = await getVectorStore().search(vector, limit * 3, filter);

    let results: KnowledgeSearchResult[] = hits.map((h) => ({
      chunkId: h.id,
      sourceId: (h.metadata?.sourceId as string) ?? "",
      title: (h.metadata?.title as string) ?? "Knowledge",
      content: (h.metadata?.content as string) ?? "",
      chunkType: (h.metadata?.chunkType as string) ?? "NOTE",
      score: h.score,
      meetingId: h.metadata?.meetingId as string | undefined,
      projectId: h.metadata?.projectId as string | undefined,
      workspaceId: h.metadata?.workspaceId as string | undefined,
      topics: (h.metadata?.topics as string[]) ?? [],
      keywords: (h.metadata?.keywords as string[]) ?? [],
    }));

    if (results.every((r) => r.score < 0.1)) {
      results = await this.keywordFallback(userId, organizationId, query, options);
    }

    results = rankChunks(deduplicateByContent(results)).slice(0, limit);

    await prisma.searchHistory.create({
      data: {
        organizationId,
        userId,
        query,
        scope: options.scope ?? "organization",
        resultsCount: results.length,
        filtersJson: options,
      },
    });

    return results;
  },

  async keywordFallback(
    userId: string,
    organizationId: string,
    query: string,
    options: {
      meetingId?: string;
      projectId?: string;
      workspaceId?: string;
      limit?: number;
    },
  ): Promise<KnowledgeSearchResult[]> {
    const q = query.toLowerCase();
    const chunks = await prisma.knowledgeChunk.findMany({
      where: {
        organizationId,
        ...(options.meetingId
          ? { source: { meetingId: options.meetingId } }
          : {}),
        ...(options.projectId
          ? { source: { projectId: options.projectId } }
          : {}),
      },
      include: { source: true },
      take: 100,
    });

    return chunks
      .filter((c) => c.content.toLowerCase().includes(q))
      .map((c) => ({
        chunkId: c.id,
        sourceId: c.sourceId,
        title: c.source.title,
        content: c.content,
        chunkType: c.chunkType,
        score: 0.5,
        meetingId: c.source.meetingId ?? undefined,
        projectId: c.source.projectId ?? undefined,
        workspaceId: c.source.workspaceId ?? undefined,
        topics: c.topics,
        keywords: c.keywords,
      }))
      .slice(0, options.limit ?? 10);
  },

  buildContext(results: KnowledgeSearchResult[]): string {
    let context = "";
    for (const r of results) {
      const block = `[${r.title}] (${r.chunkType}): ${r.content}\n`;
      if (context.length + block.length > MAX_CONTEXT_CHARS) break;
      context += block;
    }
    return context;
  },

  toCitations(results: KnowledgeSearchResult[]): CopilotCitation[] {
    return results.map((r) => ({
      chunkId: r.chunkId,
      sourceId: r.sourceId,
      title: r.title,
      snippet: r.content.slice(0, 200),
      score: r.score,
      meetingId: r.meetingId,
      projectId: r.projectId,
      href: r.meetingId ? `/dashboard/meetings/${r.meetingId}` : undefined,
    }));
  },
};
