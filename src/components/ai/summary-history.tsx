"use client";

import { SummaryCard } from "./summary-card";

interface SummaryHistoryProps {
  versions?: Array<{
    id: string;
    version: number;
    executiveSummary?: string | null;
    createdAt: string;
  }>;
}

export function SummaryHistory({ versions = [] }: SummaryHistoryProps) {
  if (versions.length <= 1) return null;
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">Previous versions</p>
      {versions.slice(1, 4).map((v) => (
        <div key={v.id} className="rounded border p-2 text-xs">
          <span className="text-muted-foreground">v{v.version}</span>
          <p className="mt-1 line-clamp-2">{v.executiveSummary}</p>
        </div>
      ))}
    </div>
  );
}

export { SummaryCard };
