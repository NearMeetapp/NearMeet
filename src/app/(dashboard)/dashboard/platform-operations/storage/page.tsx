"use client";

import { useStorageStats } from "@/hooks/platform-ops";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function PlatformOpsStoragePage() {
  const { data, isLoading } = useStorageStats();
  const d = data as { provider?: string; objects?: Array<{ key: string; sizeBytes: number }> };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Object Storage</h1>
        <p className="text-sm text-muted-foreground">Provider: {d?.provider ?? "LOCAL"}</p>
      </div>
      <Card>
        <CardHeader><CardTitle>Objects</CardTitle></CardHeader>
        <CardContent className="text-sm">
          {isLoading ? <Skeleton className="h-20 w-full" /> : d?.objects?.length ? (
            d.objects.map((o) => (
              <div key={o.key} className="flex justify-between py-2 border-b last:border-0">
                <span>{o.key}</span>
                <span>{o.sizeBytes} bytes</span>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground">No objects in default bucket.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
