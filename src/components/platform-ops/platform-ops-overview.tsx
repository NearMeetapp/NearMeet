"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlatformHealth, useMetrics, useRegions, useQueues } from "@/hooks/platform-ops";

export function PlatformOpsOverview() {
  const { data: health, isLoading: healthLoading } = usePlatformHealth();
  const { data: metrics, isLoading: metricsLoading } = useMetrics();
  const { data: regions } = useRegions();
  const { data: queues } = useQueues();

  const stats = [
    { label: "Platform Status", value: health?.status?.toUpperCase() },
    { label: "Active Region", value: health?.region },
    { label: "Uptime (sec)", value: health?.uptimeSec },
    { label: "Requests", value: metrics?.requests },
    { label: "Memory (MB)", value: metrics?.memoryMb },
    { label: "Queue Depth", value: (queues as { depth?: number })?.depth ?? metrics?.queueDepth },
    { label: "Regions", value: regions?.regions?.length },
    { label: "Errors", value: metrics?.errors },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Platform Operations</h1>
        <p className="text-sm text-muted-foreground">Global cloud infrastructure overview</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
            </CardHeader>
            <CardContent>
              {healthLoading || metricsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <p className="text-2xl font-bold">{stat.value ?? "—"}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Service Health</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {health?.services?.map((s) => (
            <div key={s.service} className="flex justify-between">
              <span className="capitalize">{s.service}</span>
              <span className="font-medium capitalize">{s.status}</span>
            </div>
          )) ?? <p className="text-muted-foreground">Loading services…</p>}
        </CardContent>
      </Card>
    </div>
  );
}
