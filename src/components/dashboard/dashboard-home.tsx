"use client";

import dynamic from "next/dynamic";
import { Bot, Clock, Users, Video } from "lucide-react";

import { ActivityTimeline } from "@/components/dashboard/activity-timeline";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { RecentMeetingsCard } from "@/components/dashboard/recent-meetings-card";
import { StatsGrid } from "@/components/dashboard/stats-grid";
import { UpcomingMeetingsCard } from "@/components/dashboard/upcoming-meetings-card";
import { AIUsageWidget } from "@/components/dashboard/widgets/ai-usage-widget";
import { BlockchainWidget } from "@/components/dashboard/widgets/blockchain-widget";
import { ErrorState } from "@/components/common/error-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { featureFlags } from "@/config/features";
import { useActivityQuery } from "@/hooks/queries/use-activity-query";
import { useDashboardAnalyticsQuery } from "@/hooks/queries/use-analytics-query";
import { usePastMeetingsQuery, useUpcomingMeetingsQuery } from "@/hooks/queries/use-meetings-query";
import { useAuth } from "@/hooks/use-auth";

const WelcomeHero = dynamic(
  () => import("@/components/dashboard/welcome-hero").then((m) => m.WelcomeHero),
  { ssr: false, loading: () => <div className="h-28 animate-pulse rounded-xl bg-muted" /> },
);

export function DashboardHome() {
  const { user } = useAuth();
  const { data, isLoading, isError, refetch } = useDashboardAnalyticsQuery();
  const { data: upcoming = [], isLoading: upcomingLoading } = useUpcomingMeetingsQuery();
  const { data: past = [], isLoading: pastLoading } = usePastMeetingsQuery();
  const { data: activity = [], isLoading: activityLoading } = useActivityQuery(8);

  if (isError) {
    return (
      <ErrorState
        title="Failed to load dashboard"
        message="Could not fetch dashboard data. Please try again."
        onRetry={() => void refetch()}
      />
    );
  }

  const stats = data?.stats;
  const displayName = user?.displayName ?? user?.walletAddress?.split(".")[0] ?? "there";

  const statCards = [
    { title: "Meetings Hosted", value: stats?.meetingsHosted ?? 0, icon: Video },
    { title: "Hours in Meetings", value: stats?.hoursInMeetings ?? 0, icon: Clock },
    ...(featureFlags.ai
      ? [{ title: "AI Summaries", value: stats?.aiSummaries ?? 0, icon: Bot }]
      : []),
    { title: "Meetings Joined", value: stats?.meetingsJoined ?? 0, icon: Users },
  ];

  return (
    <div className="page-container space-y-8 py-6 md:py-8">
      <WelcomeHero name={displayName} />
      <QuickActions />

      <StatsGrid
        loading={isLoading}
        columns={statCards.length as 2 | 3 | 4}
        stats={statCards}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <UpcomingMeetingsCard meetings={upcoming} loading={upcomingLoading} />
        <RecentMeetingsCard meetings={past} loading={pastLoading} />
      </div>

      {(featureFlags.ai || featureFlags.smartContract) && (
        <div className="grid gap-6 md:grid-cols-2">
          {featureFlags.ai && <AIUsageWidget data={data?.aiUsage} loading={isLoading} />}
          <BlockchainWidget loading={isLoading} />
        </div>
      )}

      <Card variant="elevated">
        <CardHeader>
          <CardTitle className="text-base">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <ActivityTimeline items={activity} loading={activityLoading} limit={6} />
        </CardContent>
      </Card>
    </div>
  );
}
