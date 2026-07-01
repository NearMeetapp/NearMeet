"use client";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { AIUsageCard } from "@/components/ai";
import { useAIUsage } from "@/hooks/ai";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AIDashboardContent() {
  const { data: usage, isLoading } = useAIUsage();

  return (
    <div className="page-container space-y-8 py-6 md:py-8">
      <DashboardHeader
        title="AI Overview"
        description="Meeting intelligence, usage, and insights"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <AIUsageCard />
        <Card variant="glass">
          <CardHeader>
            <CardTitle className="text-base">Platform Stats</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Total Tokens</p>
              <p className="text-2xl font-bold tabular-nums">
                {isLoading ? "—" : (usage?.totalTokens ?? 0).toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Estimated Cost</p>
              <p className="text-2xl font-bold tabular-nums">
                {isLoading ? "—" : `$${(usage?.totalCostUsd ?? 0).toFixed(4)}`}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Summaries Generated</p>
              <p className="text-2xl font-bold tabular-nums">{usage?.summaries ?? 0}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Transcript Segments</p>
              <p className="text-2xl font-bold tabular-nums">{usage?.transcripts ?? 0}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card variant="glass">
        <CardHeader>
          <CardTitle className="text-base">AI Capabilities</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 text-sm text-muted-foreground">
          <p>Executive & detailed meeting summaries</p>
          <p>Speaker-labeled transcript ingestion</p>
          <p>Action item extraction with confidence</p>
          <p>Participation & engagement insights</p>
          <p>Semantic meeting search</p>
          <p>Translation pipeline (architecture ready)</p>
        </CardContent>
      </Card>
    </div>
  );
}
