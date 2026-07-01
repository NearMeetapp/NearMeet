"use client";

import { useMetrics } from "@/hooks/platform-ops";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function PlatformOpsMetricsPage() {
  const { data, isLoading } = useMetrics();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Metrics</h1>
        <p className="text-sm text-muted-foreground">Platform performance and resource metrics</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Object.entries(data ?? {}).filter(([k]) => !["cache"].includes(k)).map(([k, v]) => (
          <Card key={k}>
            <CardHeader className="pb-2"><CardTitle className="text-sm capitalize">{k.replace(/([A-Z])/g, " $1")}</CardTitle></CardHeader>
            <CardContent>{isLoading ? <Skeleton className="h-8 w-16" /> : <p className="text-xl font-bold">{String(v)}</p>}</CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
