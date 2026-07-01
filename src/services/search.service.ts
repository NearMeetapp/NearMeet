import "server-only";

import { prisma } from "@/lib/db";
import { transcriptService } from "@/services/transcript.service";
import { summaryService } from "@/services/summary.service";

export interface SearchResult {
  type: "transcript" | "summary" | "keyword";
  meetingId: string;
  meetingName: string;
  snippet: string;
  score: number;
  metadata?: Record<string, unknown>;
}

export const searchService = {
  async searchMeetings(userId: string, query: string, meetingId?: string) {
    const meetings = await prisma.meeting.findMany({
      where: {
        deletedAt: null,
        ...(meetingId ? { id: meetingId } : {}),
        OR: [
          { creatorId: userId },
          { hosts: { some: { userId } } },
          { participants: { some: { userId } } },
        ],
      },
      select: { id: true, name: true },
      take: 20,
    });

    const results: SearchResult[] = [];
    const q = query.toLowerCase();

    for (const meeting of meetings) {
      const transcriptHits = await transcriptService.searchKeyword(meeting.id, query);
      for (const hit of transcriptHits) {
        results.push({
          type: "transcript",
          meetingId: meeting.id,
          meetingName: meeting.name,
          snippet: hit.content.slice(0, 200),
          score: 0.9,
          metadata: { startMs: hit.startMs, speakerLabel: hit.speakerLabel },
        });
      }

      const summaries = await summaryService.listVersions(meeting.id);
      for (const s of summaries) {
        const text = [
          s.executiveSummary,
          s.detailedSummary,
          s.bulletSummary,
        ]
          .filter(Boolean)
          .join(" ");
        if (text.toLowerCase().includes(q)) {
          results.push({
            type: "summary",
            meetingId: meeting.id,
            meetingName: meeting.name,
            snippet: (s.executiveSummary ?? "").slice(0, 200),
            score: 0.85,
            metadata: { version: s.version },
          });
        }
      }

      if (meeting.name.toLowerCase().includes(q)) {
        results.push({
          type: "keyword",
          meetingId: meeting.id,
          meetingName: meeting.name,
          snippet: meeting.name,
          score: 0.7,
        });
      }
    }

    return results.sort((a, b) => b.score - a.score).slice(0, 50);
  },

  async semanticSearch(userId: string, query: string, meetingId?: string) {
    const keywordResults = await this.searchMeetings(userId, query, meetingId);
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    return keywordResults.map((r) => {
      const overlap = tokens.filter((t) => r.snippet.toLowerCase().includes(t)).length;
      return { ...r, score: r.score + overlap * 0.05 };
    }).sort((a, b) => b.score - a.score);
  },
};
