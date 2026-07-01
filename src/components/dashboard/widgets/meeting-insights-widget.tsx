"use client";

import { BarChart3, Clock, TrendingUp, Users } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import type { MeetingInsights } from "@/types/dashboard.types";

interface MeetingInsightsWidgetProps {
  data?: MeetingInsights;
  loading?: boolean;
  className?: string;
}

export function MeetingInsightsWidget({ data, loading, className }: MeetingInsightsWidgetProps) {
  const metrics = [
    { label: "Meetings This Week", value: data?.meetingsThisWeek ?? 0, icon: BarChart3 },
    { label: "Average Duration", value: `${data?.averageDurationMins ?? 0}m`, icon: Clock },
    { label: "Average Participants", value: data?.averageParticipants ?? 0, icon: Users },
    { label: "Completion Rate", value: `${data?.completionRate ?? 0}%`, icon: TrendingUp },
  ];

  return (
    <Card variant="glass" className={cn(className)}>
      <CardHeader>
        <CardTitle className="text-base">Meeting Insights</CardTitle>
        <CardDescription>Your meeting performance this week</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-lg border bg-background/50 p-3">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="text-xs">{label}</span>
              </div>
              {loading ? (
                <Skeleton className="mt-2 h-7 w-16" />
              ) : (
                <p className="mt-1 text-xl font-bold tabular-nums">{value}</p>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
