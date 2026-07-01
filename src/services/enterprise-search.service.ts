import "server-only";

import { prisma } from "@/lib/db";
import { searchEngine } from "@/infrastructure/search/engine";
import type { SearchQuery, SearchResultPage } from "@/types/infrastructure.types";

export const enterpriseSearchService = {
  async search(query: SearchQuery, mode: "keyword" | "semantic" | "hybrid" = "hybrid"): Promise<SearchResultPage> {
    return searchEngine.search(query, mode);
  },

  async index(type: string, id: string, title: string, body: string, metadata?: Record<string, unknown>) {
    return searchEngine.index(type, id, { title, body, metadata });
  },

  async indexFromDatabase(type: string, limit = 50) {
    if (type === "meetings") {
      const meetings = await prisma.meeting.findMany({
        where: { deletedAt: null },
        take: limit,
        select: { id: true, name: true, description: true },
      });
      for (const m of meetings) {
        await this.index("meeting", m.id, m.name, m.description ?? "");
      }
    }
  },
};
