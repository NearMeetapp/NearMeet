import type { SearchHit, SearchQuery, SearchResultPage } from "@/types/infrastructure.types";

export type SearchMode = "keyword" | "semantic" | "hybrid";

export interface SearchEngine {
  search(query: SearchQuery, mode?: SearchMode): Promise<SearchResultPage>;
  index(type: string, id: string, document: { title: string; body: string; metadata?: Record<string, unknown> }): Promise<void>;
}

export class HybridSearchEngine implements SearchEngine {
  private indexStore = new Map<string, { type: string; title: string; body: string; metadata?: Record<string, unknown> }>();

  async index(type: string, id: string, document: { title: string; body: string; metadata?: Record<string, unknown> }) {
    this.indexStore.set(`${type}:${id}`, { type, ...document });
  }

  async search(query: SearchQuery, mode: SearchMode = "hybrid"): Promise<SearchResultPage> {
    const q = query.q.toLowerCase();
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;
    const types = query.types;

    const hits: SearchHit[] = [];
    for (const [key, doc] of this.indexStore) {
      if (types && !types.includes(doc.type)) continue;
      const haystack = `${doc.title} ${doc.body}`.toLowerCase();
      if (!haystack.includes(q) && mode !== "semantic") continue;
      const score = mode === "semantic" ? 0.75 : haystack.indexOf(q) >= 0 ? 0.9 : 0.5;
      if (score < 0.5) continue;
      const snippet = doc.body.slice(0, 200);
      hits.push({ id: key, type: doc.type, title: doc.title, snippet, score, metadata: doc.metadata });
    }

    hits.sort((a, b) => b.score - a.score);
    const start = (page - 1) * pageSize;
    return { hits: hits.slice(start, start + pageSize), total: hits.length, page, pageSize };
  }
}

export const searchEngine = new HybridSearchEngine();
