"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";

interface TranscriptViewerProps {
  segments?: Array<{
    id: string;
    speakerLabel: string;
    content: string;
    startMs: number;
  }>;
  loading?: boolean;
}

function formatMs(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function TranscriptViewer({ segments = [], loading }: TranscriptViewerProps) {
  if (loading) return <Skeleton className="h-40 w-full" />;
  if (segments.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Transcript will appear after ingestion from recording pipeline.
      </p>
    );
  }

  return (
    <ScrollArea className="h-64 pr-3">
      <div className="space-y-3">
        {segments.map((s) => (
          <div key={s.id} className="text-sm">
            <span className="font-mono text-xs text-muted-foreground">{formatMs(s.startMs)}</span>
            <span className="ml-2 font-medium">{s.speakerLabel}</span>
            <p className="mt-0.5 text-muted-foreground">{s.content}</p>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
