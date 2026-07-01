import "server-only";

import type { ActionItemPriority, ActionItemStatus } from "@prisma/client";

import type { AIUsageMetrics } from "@/lib/ai/providers/provider.interface";
import {
  actionItemsJsonSchema,
  actionItemsOutputSchema,
} from "@/lib/ai/schemas/action-items.schema";
import {
  ACTION_ITEMS_SYSTEM_PROMPT,
  buildActionItemsUserPrompt,
} from "@/lib/ai/prompts/action-items.prompt";
import { getAvailableProvider } from "@/lib/ai/providers/provider-factory";
import { assertMeetingAIAccess, logAIUsage } from "@/lib/ai/usage";
import { prisma } from "@/lib/db";
import { summaryService } from "@/services/summary.service";
import { transcriptService } from "@/services/transcript.service";

export const actionItemService = {
  async list(meetingId: string) {
    return prisma.actionItem.findMany({
      where: { meetingId, deletedAt: null },
      orderBy: { createdAt: "desc" },
    });
  },

  async update(
    id: string,
    userId: string,
    data: Partial<{
      title: string;
      description: string;
      owner: string;
      priority: ActionItemPriority;
      status: ActionItemStatus;
      deadline: Date | null;
    }>,
  ) {
    const item = await prisma.actionItem.findFirst({
      where: { id, deletedAt: null },
      include: { meeting: { include: { hosts: true } } },
    });
    if (!item) throw new Error("Action item not found");
    const canEdit =
      item.meeting.creatorId === userId ||
      item.meeting.hosts.some((h) => h.userId === userId);
    if (!canEdit) throw new Error("Unauthorized");

    return prisma.actionItem.update({ where: { id }, data });
  },

  async generate(meetingId: string, userId?: string) {
    if (userId) await assertMeetingAIAccess(userId, meetingId);

    const meeting = await prisma.meeting.findUniqueOrThrow({
      where: { id: meetingId },
    });
    const transcript = await transcriptService.getFullText(meetingId);
    const latestSummary = await summaryService.getLatest(meetingId);

    const provider = getAvailableProvider();
    let items: Array<{
      title: string;
      description: string;
      owner: string | null;
      priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
      deadline: string | null;
      confidence: number;
    }> = [
      {
        title: "Review meeting notes",
        description: "Follow up on discussed topics",
        owner: null,
        priority: "MEDIUM",
        deadline: null,
        confidence: 0.7,
      },
    ];
    let usage: AIUsageMetrics = {
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0,
      costUsd: 0,
      modelName: "mock",
      provider: "openai",
    };

    if (provider && transcript.length > 0) {
      const result = await provider.generateStructured({
        systemPrompt: ACTION_ITEMS_SYSTEM_PROMPT,
        userPrompt: buildActionItemsUserPrompt({
          meetingName: meeting.name,
          transcript: transcriptService.wrapForPrompt(transcript),
          summary: latestSummary?.executiveSummary ?? undefined,
        }),
        schemaName: "action_items",
        schema: actionItemsJsonSchema,
        parse: (raw) => actionItemsOutputSchema.parse(raw),
      });
      items = result.data.items;
      usage = result.usage;
    }

    const created = await prisma.$transaction(
      items.map((item) =>
        prisma.actionItem.create({
          data: {
            meetingId,
            summaryVersionId: latestSummary?.id,
            title: item.title,
            description: item.description,
            owner: item.owner,
            priority: item.priority,
            deadline: item.deadline ? new Date(item.deadline) : null,
            confidence: item.confidence,
            status: "OPEN",
          },
        }),
      ),
    );

    for (const item of created) {
      await prisma.meetingActionItem.create({
        data: {
          meetingId,
          title: item.title,
          description: item.description ?? undefined,
          assignee: item.owner ?? undefined,
          dueDate: item.deadline,
        },
      });
    }

    if (userId) {
      await logAIUsage("ACTION_ITEMS", usage, {
        meetingId,
        userId,
        metadata: { count: created.length },
      });
    }

    return created;
  },
};
