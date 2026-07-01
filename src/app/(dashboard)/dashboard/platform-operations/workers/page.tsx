"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useWorkers } from "@/hooks/platform-ops";

export default function PlatformOpsWorkersPage() {
  const { data, isLoading } = useWorkers();
  const d = data as { workers?: Array<{ id: string; name: string; queue: string; status: string }> };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Workers</h1>
        <p className="text-sm text-muted-foreground">Background worker registry and execution</p>
      </div>
      <Card>
        <CardHeader><CardTitle>Registered Workers</CardTitle></CardHeader>
        <CardContent className="text-sm">
          {isLoading ? <Skeleton className="h-24 w-full" /> : d?.workers?.length ? (
            d.workers.map((w) => (
              <div key={w.id} className="flex justify-between py-2 border-b last:border-0">
                <span>{w.name}</span>
                <span className="text-muted-foreground">{w.queue} · {w.status}</span>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground">No workers registered yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
