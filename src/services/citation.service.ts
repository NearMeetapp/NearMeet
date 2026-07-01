import "server-only";

import { ragService } from "@/services/rag.service";
import type { CopilotCitation } from "@/types/copilot.types";

export const citationService = {
  formatInline(citations: CopilotCitation[]): string {
    if (citations.length === 0) return "";
    const refs = citations
      .map((c, i) => `[${i + 1}] ${c.title}`)
      .join("\n");
    return `\n\nSources:\n${refs}`;
  },

  dedupe(citations: CopilotCitation[]): CopilotCitation[] {
    const seen = new Set<string>();
    return citations.filter((c) => {
      const key = `${c.sourceId}:${c.snippet.slice(0, 50)}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  },

  async resolveForQuery(
    userId: string,
    organizationId: string,
    query: string,
    meetingId?: string,
  ): Promise<CopilotCitation[]> {
    const results = await ragService.search(userId, organizationId, query, {
      meetingId,
      limit: 5,
    });
    return this.dedupe(ragService.toCitations(results));
  },
};
