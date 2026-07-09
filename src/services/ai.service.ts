import "server-only";

import type { AIJobType } from "@prisma/client";

import { prisma } from "@/lib/db";
import { aiConfig } from "@/config/ai";
import { getAvailableProvider } from "@/lib/ai/providers/provider-factory";
import { checkAIRateLimit } from "@/lib/ai/usage";

export class AIServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AIServiceError";
  }
}

export const aiService = {
  isEnabled() {
    return aiConfig.enabled;
  },

  isConfigured() {
    return !!getAvailableProvider();
  },

  assertEnabled() {
    if (!this.isEnabled()) {
      throw new AIServiceError("AI features are disabled.");
    }
  },

  assertRateLimit(userId: string) {
    if (!checkAIRateLimit(`ai:${userId}`, aiConfig.rateLimitPerMinute)) {
      throw new AIServiceError("AI rate limit exceeded. Try again shortly.");
    }
  },

  async enqueueJob(
    meetingId: string,
    userId: string | undefined,
    jobType: AIJobType,
    payload?: Record<string, unknown>,
  ) {
    return prisma.aIJob.create({
      data: {
        meetingId,
        userId,
        jobType,
        status: "QUEUED",
        payload: payload ?? undefined,
      },
    });
  },

  async processNextJob(meetingId?: string) {
    const job = await prisma.aIJob.findFirst({
      where: {
        status: { in: ["QUEUED", "RETRYING"] },
        ...(meetingId ? { meetingId } : {}),
      },
      orderBy: { scheduledAt: "asc" },
    });
    if (!job) return null;

    await prisma.aIJob.update({
      where: { id: job.id },
      data: { status: "PROCESSING", startedAt: new Date(), attempts: { increment: 1 } },
    });

    try {
      const { summaryService } = await import("@/services/summary.service");
      const { insightService } = await import("@/services/insight.service");
      const { actionItemService } = await import("@/services/action-item.service");
      const { transcriptService } = await import("@/services/transcript.service");

      let result: unknown;
      switch (job.jobType) {
        case "SUMMARY":
          result = await summaryService.generate(job.meetingId, job.userId ?? undefined);
          break;
        case "INSIGHTS":
          result = await insightService.generate(job.meetingId, job.userId ?? undefined);
          break;
        case "ACTION_ITEMS":
          result = await actionItemService.generate(job.meetingId, job.userId ?? undefined);
          break;
        case "TRANSCRIPT":
          result = await transcriptService.processIngestion(
            job.meetingId,
            (job.payload as { segments?: unknown[] })?.segments as never,
          );
          break;
        default:
          result = { skipped: true, jobType: job.jobType };
      }

      return prisma.aIJob.update({
        where: { id: job.id },
        data: {
          status: "COMPLETED",
          completedAt: new Date(),
          result: result as object,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      const failed = job.attempts + 1 >= job.maxAttempts;
      return prisma.aIJob.update({
        where: { id: job.id },
        data: {
          status: failed ? "FAILED" : "RETRYING",
          error: message,
          completedAt: failed ? new Date() : null,
        },
      });
    }
  },

  async getUsageStats(userId: string) {
    const [logs, totals] = await Promise.all([
      prisma.aIUsageLog.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
      prisma.aIUsageLog.aggregate({
        where: { userId },
        _sum: { totalTokens: true, costUsd: true, promptTokens: true, completionTokens: true },
        _count: true,
      }),
    ]);

    const summaries = await prisma.aISummaryVersion.count({
      where: { meeting: { creatorId: userId }, deletedAt: null },
    });
    const transcripts = await prisma.transcriptSegment.count({
      where: { meeting: { creatorId: userId }, deletedAt: null },
    });

    return {
      recentLogs: logs,
      totalRequests: totals._count,
      totalTokens: totals._sum.totalTokens ?? 0,
      totalCostUsd: totals._sum.costUsd ?? 0,
      summaries,
      transcripts,
    };
  },
};
