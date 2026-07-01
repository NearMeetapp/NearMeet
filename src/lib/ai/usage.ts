import "server-only";

import type { AIUsageType } from "@prisma/client";

import { prisma } from "@/lib/db";
import type { AIUsageMetrics } from "@/lib/ai/providers/provider.interface";

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

export async function logAIUsage(
  operation: AIUsageType,
  usage: AIUsageMetrics,
  context: { meetingId?: string; userId?: string; metadata?: Record<string, unknown> },
) {
  await prisma.aIUsageLog.create({
    data: {
      meetingId: context.meetingId,
      userId: context.userId,
      provider: usage.provider,
      modelName: usage.modelName,
      operation,
      promptTokens: usage.promptTokens,
      completionTokens: usage.completionTokens,
      totalTokens: usage.totalTokens,
      costUsd: usage.costUsd,
      metadata: context.metadata ?? undefined,
    },
  });

  if (context.meetingId) {
    await prisma.meetingAIUsage.create({
      data: {
        meetingId: context.meetingId,
        userId: context.userId,
        type: operation,
        modelName: usage.modelName,
        promptTokens: usage.promptTokens,
        completionTokens: usage.completionTokens,
        totalTokens: usage.totalTokens,
        costUsd: usage.costUsd,
        processingStatus: "COMPLETED",
        metadata: context.metadata ?? undefined,
      },
    });
  }
}

export function checkAIRateLimit(key: string, maxPerMinute: number): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= maxPerMinute) return false;
  entry.count += 1;
  return true;
}

export async function assertMeetingAIAccess(userId: string, meetingId: string) {
  const meeting = await prisma.meeting.findFirst({
    where: {
      id: meetingId,
      deletedAt: null,
      OR: [
        { creatorId: userId },
        { hosts: { some: { userId } } },
        { participants: { some: { userId } } },
      ],
    },
    include: { settings: true },
  });
  if (!meeting) throw new Error("Meeting not found or access denied");

  const metadata = meeting.metadata as Record<string, unknown> | null;
  const allowAi =
    meeting.settings?.recordingEnabled !== false &&
    metadata?.allowAiSummary !== false;

  if (!allowAi) {
    throw new Error("AI features are disabled for this meeting");
  }

  return meeting;
}
