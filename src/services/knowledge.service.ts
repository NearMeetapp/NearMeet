import "server-only";

import type { KnowledgeChunkType, KnowledgeSourceType } from "@prisma/client";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import { embeddingService } from "@/services/embedding.service";

export const knowledgeService = {
  async assertAccess(userId: string, organizationId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.AI_USE);
  },

  async createSource(
    organizationId: string,
    data: {
      type: KnowledgeSourceType;
      title: string;
      workspaceId?: string;
      meetingId?: string;
      projectId?: string;
      teamId?: string;
      metadata?: Record<string, unknown>;
    },
  ) {
    return prisma.knowledgeSource.create({
      data: {
        organizationId,
        type: data.type,
        title: data.title,
        workspaceId: data.workspaceId,
        meetingId: data.meetingId,
        projectId: data.projectId,
        teamId: data.teamId,
        metadataJson: data.metadata,
      },
    });
  },

  async addChunk(
    organizationId: string,
    sourceId: string,
    data: {
      content: string;
      chunkType?: KnowledgeChunkType;
      chunkIndex?: number;
      keywords?: string[];
      topics?: string[];
      metadata?: Record<string, unknown>;
    },
  ) {
    const chunk = await prisma.knowledgeChunk.create({
      data: {
        organizationId,
        sourceId,
        content: data.content,
        chunkType: data.chunkType ?? "NOTE",
        chunkIndex: data.chunkIndex ?? 0,
        keywords: data.keywords ?? [],
        topics: data.topics ?? [],
        metadataJson: data.metadata,
      },
    });

    await embeddingService.storeChunkEmbedding(chunk.id, chunk.content, organizationId);
    return chunk;
  },

  async indexMeeting(userId: string, organizationId: string, meetingId: string) {
    await this.assertAccess(userId, organizationId);

    const meeting = await prisma.meeting.findFirst({
      where: { id: meetingId, deletedAt: null },
      include: {
        workspace: true,
        summaries: { where: { deletedAt: null }, take: 5, orderBy: { createdAt: "desc" } },
      },
    });
    if (!meeting) throw new Error("Meeting not found");

    let source = await prisma.knowledgeSource.findFirst({
      where: { organizationId, meetingId, type: "MEETING" },
    });
    if (!source) {
      source = await this.createSource(organizationId, {
        type: "MEETING",
        title: meeting.name,
        meetingId,
        workspaceId: meeting.workspaceId ?? undefined,
      });
    }

    const summaries = await prisma.aISummaryVersion.findMany({
      where: { meetingId, deletedAt: null },
      orderBy: { version: "desc" },
      take: 3,
    });

    for (const [i, s] of summaries.entries()) {
      const content = [s.executiveSummary, s.detailedSummary, s.bulletSummary]
        .filter(Boolean)
        .join("\n");
      if (!content) continue;
      await this.addChunk(organizationId, source.id, {
        content,
        chunkType: "SUMMARY",
        chunkIndex: i,
        topics: (s.keyDecisions as string[]) ?? [],
      });
    }

    const segments = await prisma.transcriptSegment.findMany({
      where: { meetingId, deletedAt: null },
      orderBy: { chunkIndex: "asc" },
      take: 50,
    });

    for (const [i, seg] of segments.entries()) {
      await this.addChunk(organizationId, source.id, {
        content: `${seg.speakerLabel}: ${seg.content}`,
        chunkType: "TRANSCRIPT",
        chunkIndex: 100 + i,
        metadata: { startMs: seg.startMs, speakerLabel: seg.speakerLabel },
      });
    }

    const actionItems = await prisma.actionItem.findMany({
      where: { meetingId, deletedAt: null },
      take: 20,
    });

    for (const [i, item] of actionItems.entries()) {
      await this.addChunk(organizationId, source.id, {
        content: `${item.title}${item.description ? `: ${item.description}` : ""}`,
        chunkType: "ACTION_ITEM",
        chunkIndex: 200 + i,
        keywords: [item.status, item.priority],
      });
    }

    await prisma.knowledgeSource.update({
      where: { id: source.id },
      data: { indexedAt: new Date() },
    });

    return { sourceId: source.id, indexed: true };
  },

  async listSources(userId: string, organizationId: string) {
    await this.assertAccess(userId, organizationId);
    return prisma.knowledgeSource.findMany({
      where: { organizationId },
      include: { _count: { select: { chunks: true } } },
      orderBy: { updatedAt: "desc" },
      take: 50,
    });
  },

  async getTimeline(userId: string, organizationId: string, limit = 30) {
    await this.assertAccess(userId, organizationId);
    return prisma.knowledgeChunk.findMany({
      where: { organizationId },
      include: { source: true },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  },
};
