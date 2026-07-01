"use client";

import { Sparkles } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { AISummaryView } from "@/types/ai.types";

interface SummaryCardProps {
  summary?: AISummaryView | null;
  loading?: boolean;
}

export function SummaryCard({ summary, loading }: SummaryCardProps) {
  if (loading) {
    return <Skeleton className="h-32 w-full" />;
  }
  if (!summary) {
    return (
      <p className="text-sm text-muted-foreground">
        No summary yet. Generate one from the AI panel.
      </p>
    );
  }

  return (
    <Card variant="glass" className="border-none shadow-none">
      <CardHeader className="px-0 pt-0">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Sparkles className="h-4 w-4" />
          Executive Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 px-0 pb-0 text-sm">
        <p>{summary.executiveSummary}</p>
        {summary.keyDecisions && summary.keyDecisions.length > 0 && (
          <div>
            <p className="text-xs font-medium text-muted-foreground">Key Decisions</p>
            <ul className="mt-1 list-inside list-disc">
              {summary.keyDecisions.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
        )}
        {summary.risks && summary.risks.length > 0 && (
          <div>
            <p className="text-xs font-medium text-muted-foreground">Risks</p>
            <ul className="mt-1 list-inside list-disc text-amber-600 dark:text-amber-400">
              {summary.risks.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
