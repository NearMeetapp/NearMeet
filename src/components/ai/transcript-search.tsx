"use client";

import * as React from "react";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { useSemanticSearch } from "@/hooks/ai/use-semantic-search";

interface TranscriptSearchProps {
  meetingId: string;
}

export function TranscriptSearch({ meetingId }: TranscriptSearchProps) {
  const [query, setQuery] = React.useState("");
  const { data: results = [], isFetching } = useSemanticSearch(query, meetingId);

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search transcript & summaries..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9"
        />
      </div>
      {query.length >= 2 && (
        <div className="space-y-2">
          {isFetching && <p className="text-xs text-muted-foreground">Searching...</p>}
          {results.map((r: { type: string; snippet: string; score: number }, i: number) => (
            <div key={i} className="rounded-md border p-2 text-xs">
              <span className="text-muted-foreground">{r.type}</span>
              <p className="mt-1">{r.snippet}</p>
            </div>
          ))}
          {!isFetching && results.length === 0 && (
            <p className="text-xs text-muted-foreground">No results</p>
          )}
        </div>
      )}
    </div>
  );
}
