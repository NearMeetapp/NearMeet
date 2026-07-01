"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

interface InsightCardsProps {
  insights?: {
    engagementScore?: number | null;
    topics?: string[] | null;
    keywords?: string[] | null;
    meetingHealth?: { score: number; notes: string } | null;
    participation?: Record<string, number> | null;
  } | null;
  loading?: boolean;
}

export function InsightCards({ insights, loading }: InsightCardsProps) {
  if (loading) return <Skeleton className="h-40 w-full" />;
  if (!insights) {
    return <p className="text-sm text-muted-foreground">Generate insights to see participation analytics.</p>;
  }

  return (
    <div className="space-y-3">
      {insights.engagementScore != null && (
        <Card variant="glass" className="border-none shadow-none">
          <CardHeader className="px-0 pt-0 pb-2">
            <CardTitle className="text-xs text-muted-foreground">Engagement Score</CardTitle>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <div className="flex items-center gap-2">
              <Progress value={insights.engagementScore} className="flex-1" />
              <span className="text-sm font-semibold">{Math.round(insights.engagementScore)}</span>
            </div>
          </CardContent>
        </Card>
      )}
      {insights.topics && insights.topics.length > 0 && (
        <div>
          <p className="mb-1 text-xs text-muted-foreground">Topics</p>
          <div className="flex flex-wrap gap-1">
            {insights.topics.map((t) => (
              <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
            ))}
          </div>
        </div>
      )}
      {insights.participation && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Participation</p>
          {Object.entries(insights.participation).map(([speaker, pct]) => (
            <div key={speaker} className="flex justify-between text-xs">
              <span>{speaker}</span>
              <span>{pct}%</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
