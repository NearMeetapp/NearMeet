import "server-only";

import { summaryOutputSchema, summaryJsonSchema } from "@/lib/ai/schemas/summary.schema";
import {
  SUMMARY_SYSTEM_PROMPT,
  buildSummaryUserPrompt,
} from "@/lib/ai/prompts/summary.prompt";
import type { AIUsageMetrics } from "@/lib/ai/providers/provider.interface";
import { getAvailableProvider } from "@/lib/ai/providers/provider-factory";
import { assertMeetingAIAccess, logAIUsage } from "@/lib/ai/usage";
import { prisma } from "@/lib/db";
import { transcriptService } from "@/services/transcript.service";

function mockSummary(meetingName: string) {
  return summaryOutputSchema.parse({
    executiveSummary: `${meetingName}: Team discussed key priorities and next steps.`,
    detailedSummary: "Participants reviewed progress, blockers, and assigned follow-ups.",
    technicalSummary: "Technical topics included infrastructure, API integration, and testing.",
    bulletSummary: "• Reviewed status\n• Identified blockers\n• Assigned action items",
    timeline: [{ time: "0:00", event: "Meeting started" }],
    keyDecisions: ["Proceed with current sprint plan"],
    highlights: ["Strong participation from all attendees"],
    risks: ["Timeline pressure on deliverables"],
  });
}

export const summaryService = {
  async listVersions(meetingId: string) {
    return prisma.aISummaryVersion.findMany({
      where: { meetingId, deletedAt: null },
      orderBy: [{ version: "desc" }, { createdAt: "desc" }],
    });
  },

  async getLatest(meetingId: string) {
    return prisma.aISummaryVersion.findFirst({
      where: { meetingId, deletedAt: null, processingStatus: "COMPLETED" },
      orderBy: [{ version: "desc" }, { createdAt: "desc" }],
    });
  },

  async generate(meetingId: string, userId?: string) {
    if (userId) await assertMeetingAIAccess(userId, meetingId);

    const meeting = await prisma.meeting.findUniqueOrThrow({
      where: { id: meetingId },
    });

    const transcript = await transcriptService.getFullText(meetingId);
    const participants = await prisma.meetingParticipant.findMany({
      where: { meetingId },
      include: { user: { include: { profile: true } } },
    });
    const names = participants
      .map((p) => p.user?.profile?.displayName ?? p.displayName ?? "Guest")
      .filter(Boolean);

    const provider = getAvailableProvider();
    let output;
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
        systemPrompt: SUMMARY_SYSTEM_PROMPT,
        userPrompt: buildSummaryUserPrompt({
          meetingName: meeting.name,
          transcript: transcriptService.wrapForPrompt(transcript),
          participants: names,
        }),
        schemaName: "meeting_summary",
        schema: summaryJsonSchema,
        parse: (raw) => summaryOutputSchema.parse(raw),
      });
      output = result.data;
      usage = result.usage;
    } else {
      output = mockSummary(meeting.name);
    }

    const latestVersion = await prisma.aISummaryVersion.aggregate({
      where: { meetingId, format: "EXECUTIVE" },
      _max: { version: true },
    });
    const version = (latestVersion._max.version ?? 0) + 1;

    const record = await prisma.aISummaryVersion.create({
      data: {
        meetingId,
        version,
        format: "EXECUTIVE",
        executiveSummary: output.executiveSummary,
        detailedSummary: output.detailedSummary,
        technicalSummary: output.technicalSummary,
        bulletSummary: output.bulletSummary,
        timeline: output.timeline,
        keyDecisions: output.keyDecisions,
        highlights: output.highlights,
        risks: output.risks,
        provider: usage.provider,
        modelName: usage.modelName,
        promptTokens: usage.promptTokens,
        completionTokens: usage.completionTokens,
        totalTokens: usage.totalTokens,
        costUsd: usage.costUsd,
        processingStatus: "COMPLETED",
        rawOutput: output as object,
      },
    });

    await prisma.meetingSummary.create({
      data: {
        meetingId,
        summary: output.executiveSummary,
        summaryVersion: version,
        modelName: usage.modelName,
        promptTokens: usage.promptTokens,
        completionTokens: usage.completionTokens,
        totalTokens: usage.totalTokens,
        processingStatus: "COMPLETED",
      },
    });

    if (userId) {
      await logAIUsage("SUMMARY", usage, { meetingId, userId });
    }

    return record;
  },
};
