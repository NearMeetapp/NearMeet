"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { AnalyticsChart } from "@/components/dashboard/analytics-chart";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { ErrorState } from "@/components/common/error-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDashboardAnalyticsQuery } from "@/hooks/queries/use-analytics-query";

const HEATMAP_COLORS = ["hsl(var(--muted))", "hsl(var(--primary)/0.3)", "hsl(var(--primary)/0.6)", "hsl(var(--primary))"];

function MeetingHeatmap({ data }: { data: Array<{ day: string; hour: number; value: number }> }) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const hours = [9, 10, 11, 12, 13, 14, 15, 16, 17];

  const getValue = (day: string, hour: number) =>
    data.find((d) => d.day === day && d.hour === hour)?.value ?? 0;

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[400px]">
        <div className="grid grid-cols-[auto_repeat(9,1fr)] gap-1">
          <div />
          {hours.map((h) => (
            <div key={h} className="text-center text-[10px] text-muted-foreground">
              {h}:00
            </div>
          ))}
          {days.map((day) => (
            <React.Fragment key={day}>
              <div className="pr-2 text-xs text-muted-foreground">{day}</div>
              {hours.map((hour) => {
                const value = getValue(day, hour);
                const colorIdx = Math.min(value, HEATMAP_COLORS.length - 1);
                return (
                  <div
                    key={`${day}-${hour}`}
                    className="aspect-square rounded-sm"
                    style={{ backgroundColor: HEATMAP_COLORS[colorIdx] }}
                    title={`${day} ${hour}:00 — ${value} meetings`}
                    aria-label={`${day} ${hour}:00, ${value} meetings`}
                  />
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

function TopParticipantsChart({ data }: { data: Array<{ name: string; count: number }> }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} layout="vertical" accessibilityLayer>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" tickLine={false} axisLine={false} />
        <YAxis dataKey="name" type="category" width={80} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
        <Tooltip />
        <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function AnalyticsPageContent() {
  const { data, isLoading, isError, refetch } = useDashboardAnalyticsQuery();

  if (isError) {
    return <ErrorState title="Failed to load analytics" message="Could not fetch analytics data." onRetry={() => void refetch()} />;
  }

  return (
    <div className="page-container space-y-8 py-6 md:py-8">
      <DashboardHeader
        title="Analytics"
        description="Meeting trends, usage, and participant insights"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <AnalyticsChart
          title="Meetings per Day"
          description="Daily meeting volume"
          data={data?.meetingsPerDay ?? []}
          dataKey="value"
          loading={isLoading}
        />
        <AnalyticsChart
          title="Hours per Week"
          description="Weekly meeting duration"
          data={data?.hoursPerWeek ?? []}
          dataKey="value"
          loading={isLoading}
        />
        <AnalyticsChart
          title="Participant Growth"
          description="Monthly participant trend"
          data={data?.participantGrowth ?? []}
          dataKey="value"
          loading={isLoading}
        />
        <AnalyticsChart
          title="Recording Usage"
          description="Recordings over time"
          data={data?.recordingUsage ?? []}
          dataKey="value"
          loading={isLoading}
        />
        <AnalyticsChart
          title="AI Usage"
          description="AI feature consumption"
          data={data?.aiUsageChart ?? []}
          dataKey="value"
          loading={isLoading}
        />
        <AnalyticsChart
          title="Wallet Activity"
          description="On-chain session activity"
          data={data?.walletActivityChart ?? []}
          dataKey="value"
          loading={isLoading}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card variant="glass">
          <CardHeader>
            <CardTitle>Top Participants</CardTitle>
          </CardHeader>
          <CardContent>
            {(data?.topParticipants.length ?? 0) > 0 ? (
              <TopParticipantsChart data={data?.topParticipants ?? []} />
            ) : (
              <p className="py-12 text-center text-sm text-muted-foreground">No participant data yet</p>
            )}
          </CardContent>
        </Card>

        <Card variant="glass">
          <CardHeader>
            <CardTitle>Meeting Heatmap</CardTitle>
          </CardHeader>
          <CardContent>
            <MeetingHeatmap data={data?.meetingHeatmap ?? []} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
