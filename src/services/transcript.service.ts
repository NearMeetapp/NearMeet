import "server-only";

import { prisma } from "@/lib/db";
import { wrapUserDataBlock } from "@/lib/ai/utils/sanitize";
import { chunkTranscriptSegments } from "@/lib/ai/utils/chunking";

export interface IngestSegmentInput {
  speakerLabel: string;
  speakerId?: string;
  content: string;
  startMs: number;
  endMs: number;
  language?: string;
  confidence?: number;
}

export const transcriptService = {
  async list(meetingId: string) {
    return prisma.transcriptSegment.findMany({
      where: { meetingId, deletedAt: null },
      orderBy: { startMs: "asc" },
    });
  },

  async getFullText(meetingId: string): Promise<string> {
    const segments = await this.list(meetingId);
    return segments
      .map((s) => `[${s.speakerLabel}] ${s.content}`)
      .join("\n");
  },

  async processIngestion(meetingId: string, segments: IngestSegmentInput[]) {
    if (!segments?.length) {
      const existing = await this.list(meetingId);
      return { count: existing.length, segments: existing };
    }

    const version =
      (await prisma.transcriptSegment.aggregate({
        where: { meetingId },
        _max: { version: true },
      }))._max.version ?? 0;

    const nextVersion = version + 1;

    await prisma.transcriptSegment.createMany({
      data: segments.map((s, i) => ({
        meetingId,
        speakerLabel: s.speakerLabel,
        speakerId: s.speakerId,
        content: s.content,
        startMs: s.startMs,
        endMs: s.endMs,
        language: s.language ?? "en",
        confidence: s.confidence,
        version: nextVersion,
        chunkIndex: i,
      })),
    });

    const created = await this.list(meetingId);
    return { count: created.length, version: nextVersion, segments: created };
  },

  async searchKeyword(meetingId: string, query: string) {
    const segments = await prisma.transcriptSegment.findMany({
      where: {
        meetingId,
        deletedAt: null,
        content: { contains: query, mode: "insensitive" },
      },
      orderBy: { startMs: "asc" },
      take: 50,
    });
    return segments;
  },

  async exportTranscript(meetingId: string, format: "txt" | "json" = "txt") {
    const segments = await this.list(meetingId);
    if (format === "json") return JSON.stringify(segments, null, 2);
    return segments
      .map(
        (s) =>
          `[${formatMs(s.startMs)}] ${s.speakerLabel}: ${s.content}`,
      )
      .join("\n");
  },

  formatForAI(segments: Array<{ speakerLabel: string; content: string; startMs: number; endMs: number }>) {
    const batches = chunkTranscriptSegments(segments);
    return batches.map((batch) =>
      batch
        .map((s) => `[${formatMs(s.startMs)}] ${s.speakerLabel}: ${s.content}`)
        .join("\n"),
    );
  },

  wrapForPrompt(transcript: string) {
    return wrapUserDataBlock("TRANSCRIPT", transcript);
  },
};

function formatMs(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${String(sec).padStart(2, "0")}`;
}
