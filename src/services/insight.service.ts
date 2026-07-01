import "server-only";

import { insightsJsonSchema, insightsOutputSchema } from "@/lib/ai/schemas/summary.schema";
import type { AIUsageMetrics } from "@/lib/ai/providers/provider.interface";
import { getAvailableProvider } from "@/lib/ai/providers/provider-factory";
import { assertMeetingAIAccess, logAIUsage } from "@/lib/ai/usage";
import { prisma } from "@/lib/db";
import { transcriptService } from "@/services/transcript.service";

const INSIGHTS_SYSTEM = `Analyze meeting transcript for participation, topics, keywords, important moments, and engagement. Output structured JSON.`;

export const insightService = {
  async getLatest(meetingId: string) {
    return prisma.meetingInsight.findFirst({
      where: { meetingId, deletedAt: null },
      orderBy: { createdAt: "desc" },
    });
  },

  async generate(meetingId: string, userId?: string) {
    if (userId) await assertMeetingAIAccess(userId, meetingId);

    const segments = await transcriptService.list(meetingId);
    const transcript = await transcriptService.getFullText(meetingId);

    const speakerStats = computeSpeakerStats(segments);

    const provider = getAvailableProvider();
    let output = insightsOutputSchema.parse({
      speakingTime: speakerStats.speakingTime,
      participation: speakerStats.participation,
      topics: ["General discussion"],
      keywords: extractKeywords(transcript),
      importantMoments: [{ time: "0:00", description: "Meeting opened" }],
      meetingHealth: { score: 75, notes: "Balanced participation" },
      engagementScore: 72,
    });
    let usage: AIUsageMetrics = {
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0,
      costUsd: 0,
      modelName: "mock",
      provider: "openai",
    };

    if (provider && transcript.length > 50) {
      const result = await provider.generateStructured({
        systemPrompt: INSIGHTS_SYSTEM,
        userPrompt: transcriptService.wrapForPrompt(transcript),
        schemaName: "meeting_insights",
        schema: insightsJsonSchema,
        parse: (raw) => insightsOutputSchema.parse(raw),
      });
      output = result.data;
      usage = result.usage;
    }

    const insight = await prisma.meetingInsight.create({
      data: {
        meetingId,
        speakingTime: output.speakingTime,
        participation: output.participation,
        topics: output.topics,
        keywords: output.keywords,
        importantMoments: output.importantMoments,
        meetingHealth: output.meetingHealth,
        engagementScore: output.engagementScore,
        provider: usage.provider,
        modelName: usage.modelName,
      },
    });

    await prisma.speakerInsight.deleteMany({ where: { meetingId } });
    for (const [label, secs] of Object.entries(output.speakingTime)) {
      const pct = output.participation[label] ?? 0;
      await prisma.speakerInsight.create({
        data: {
          meetingId,
          speakerLabel: label,
          speakingTimeSecs: Math.round(secs),
          wordCount: Math.round(secs * 2.5),
          participationPct: pct,
        },
      });
    }

    if (userId) {
      await logAIUsage("INSIGHTS", usage, { meetingId, userId });
    }

    return insight;
  },
};

function computeSpeakerStats(
  segments: Array<{ speakerLabel: string; content: string; startMs: number; endMs: number }>,
) {
  const speakingTime: Record<string, number> = {};
  let total = 0;
  for (const s of segments) {
    const dur = Math.max(0, (s.endMs - s.startMs) / 1000);
    speakingTime[s.speakerLabel] = (speakingTime[s.speakerLabel] ?? 0) + dur;
    total += dur;
  }
  const participation: Record<string, number> = {};
  for (const [label, secs] of Object.entries(speakingTime)) {
    participation[label] = total > 0 ? Math.round((secs / total) * 100) : 0;
  }
  return { speakingTime, participation };
}

function extractKeywords(text: string): string[] {
  const words = text.toLowerCase().match(/\b[a-z]{5,}\b/g) ?? [];
  const freq = new Map<string, number>();
  for (const w of words) freq.set(w, (freq.get(w) ?? 0) + 1);
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([w]) => w);
}
