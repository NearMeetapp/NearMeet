"use client";

import { useState } from "react";

import { CitationViewer } from "@/components/copilot/citation-viewer";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useKnowledgeSearch } from "@/hooks/copilot";

export function KnowledgeExplorer() {
  const [query, setQuery] = useState("");
  const { data: results, isFetching } = useKnowledgeSearch(query, query.length > 2);

  return (
    <div className="space-y-4">
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search organization knowledge..."
      />
      <ScrollArea className="h-[400px] rounded-lg border border-border/60 p-4">
        {isFetching && <p className="text-sm text-muted-foreground">Searching...</p>}
        {!isFetching && (!results || results.length === 0) && query.length > 2 && (
          <p className="text-sm text-muted-foreground">No results found.</p>
        )}
        <div className="space-y-3">
          {results?.map((r) => (
            <div key={r.chunkId} className="rounded-lg border border-border/40 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium text-sm">{r.title}</p>
                <span className="text-xs text-muted-foreground">{r.chunkType}</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground line-clamp-3">{r.content}</p>
            </div>
          ))}
        </div>
      </ScrollArea>
      {results && results.length > 0 && (
        <CitationViewer
          citations={results.map((r) => ({
            chunkId: r.chunkId,
            sourceId: r.sourceId,
            title: r.title,
            snippet: r.content.slice(0, 200),
            score: r.score,
            meetingId: r.meetingId,
            projectId: r.projectId,
          }))}
        />
      )}
    </div>
  );
}
