import "server-only";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import type { EntityEdge, EntityGraph, EntityNode } from "@/types/copilot.types";

export const entityService = {
  async extractFromMeeting(userId: string, organizationId: string, meetingId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.AI_USE);

    const meeting = await prisma.meeting.findFirst({
      where: { id: meetingId, deletedAt: null },
      include: {
        participants: { include: { user: { include: { profile: true } } } },
      },
    });
    if (!meeting) throw new Error("Meeting not found");

    const meetingNodeId = meeting.id;
    await this.upsertRelation(organizationId, "MEETING", meetingNodeId, "ORGANIZATION", organizationId, "BELONGS_TO");

    for (const p of meeting.participants) {
      const name = p.displayName ?? p.user.profile?.displayName ?? "Participant";
      await this.upsertRelation(
        organizationId,
        "PERSON",
        p.userId,
        "MEETING",
        meetingNodeId,
        "PARTICIPATED_IN",
        { displayName: name },
      );
    }

    const summaries = await prisma.aISummaryVersion.findMany({
      where: { meetingId, deletedAt: null },
      take: 1,
      orderBy: { version: "desc" },
    });

    const topics = (summaries[0]?.highlights as string[]) ?? [];
    for (const topic of topics.slice(0, 10)) {
      const topicId = `topic:${topic.toLowerCase().replace(/\s+/g, "-")}`;
      await this.upsertRelation(
        organizationId,
        "TOPIC",
        topicId,
        "MEETING",
        meetingNodeId,
        "DISCUSSED",
        { name: topic },
      );
    }

    return { extracted: meeting.participants.length + topics.length };
  },

  async upsertRelation(
    organizationId: string,
    sourceType: string,
    sourceId: string,
    targetType: string,
    targetId: string,
    relationType: string,
    metadata?: Record<string, unknown>,
  ) {
    const existing = await prisma.knowledgeRelation.findFirst({
      where: {
        organizationId,
        sourceEntityType: sourceType as "MEETING",
        sourceEntityId: sourceId,
        targetEntityType: targetType as "MEETING",
        targetEntityId: targetId,
        relationType: relationType as "DISCUSSED",
      },
    });
    if (existing) return existing;

    return prisma.knowledgeRelation.create({
      data: {
        organizationId,
        sourceEntityType: sourceType as "MEETING",
        sourceEntityId: sourceId,
        targetEntityType: targetType as "MEETING",
        targetEntityId: targetId,
        relationType: relationType as "DISCUSSED",
        metadataJson: metadata,
      },
    });
  },
};

export const graphService = {
  async getGraph(
    userId: string,
    organizationId: string,
    options: { entityType?: string; entityId?: string; limit?: number } = {},
  ): Promise<EntityGraph> {
    await requirePermission(userId, organizationId, PERMISSIONS.AI_USE);

    const limit = options.limit ?? 50;
    const relations = await prisma.knowledgeRelation.findMany({
      where: {
        organizationId,
        ...(options.entityType && options.entityId
          ? {
              OR: [
                { sourceEntityType: options.entityType as "MEETING", sourceEntityId: options.entityId },
                { targetEntityType: options.entityType as "MEETING", targetEntityId: options.entityId },
              ],
            }
          : {}),
      },
      take: limit,
    });

    const nodeMap = new Map<string, EntityNode>();
    for (const r of relations) {
      if (!nodeMap.has(r.sourceEntityId)) {
        nodeMap.set(r.sourceEntityId, {
          id: r.sourceEntityId,
          entityType: r.sourceEntityType,
          name: (r.metadataJson as Record<string, string>)?.name ?? r.sourceEntityId,
        });
      }
      if (!nodeMap.has(r.targetEntityId)) {
        nodeMap.set(r.targetEntityId, {
          id: r.targetEntityId,
          entityType: r.targetEntityType,
          name: (r.metadataJson as Record<string, string>)?.name ?? r.targetEntityId,
        });
      }
    }

    const edges: EntityEdge[] = relations.map((r) => ({
      id: r.id,
      sourceId: r.sourceEntityId,
      targetId: r.targetEntityId,
      relationType: r.relationType,
      weight: r.weight,
    }));

    return { nodes: [...nodeMap.values()], edges };
  },
};
