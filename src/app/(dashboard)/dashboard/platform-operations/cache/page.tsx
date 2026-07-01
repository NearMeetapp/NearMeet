"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCacheStats } from "@/hooks/platform-ops";

export default function PlatformOpsCachePage() {
  const { data, isLoading } = useCacheStats();
  const d = data as { hits?: number; misses?: number; keys?: number };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Redis / Cache</h1>
        <p className="text-sm text-muted-foreground">Distributed cache metrics and namespacing</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: "Hits", value: d?.hits },
          { label: "Misses", value: d?.misses },
          { label: "Keys", value: d?.keys },
        ].map((s) => (
          <Card key={s.label}>
            <CardHeader className="pb-2"><CardTitle className="text-sm">{s.label}</CardTitle></CardHeader>
            <CardContent>{isLoading ? <Skeleton className="h-8 w-12" /> : <p className="text-2xl font-bold">{s.value ?? 0}</p>}</CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
