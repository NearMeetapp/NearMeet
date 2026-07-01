"use client";

import Link from "next/link";

import type { CopilotCitation } from "@/types/copilot.types";

interface CitationViewerProps {
  citations: CopilotCitation[];
}

export function CitationViewer({ citations }: CitationViewerProps) {
  if (citations.length === 0) return null;

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Sources</p>
      <ul className="space-y-1">
        {citations.map((c, i) => (
          <li key={c.chunkId} className="text-sm">
            <span className="text-muted-foreground">[{i + 1}] </span>
            {c.href ? (
              <Link href={c.href} className="text-primary hover:underline">
                {c.title}
              </Link>
            ) : (
              <span>{c.title}</span>
            )}
            <span className="ml-2 text-xs text-muted-foreground">
              {(c.score * 100).toFixed(0)}% match
            </span>
            <p className="text-xs text-muted-foreground line-clamp-1">{c.snippet}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
