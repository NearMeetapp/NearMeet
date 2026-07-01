"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueues } from "@/hooks/platform-ops";

export default function PlatformOpsQueuesPage() {
  const { data, isLoading } = useQueues();
  const d = data as { depth?: number; deadLetter?: number; recent?: Array<{ id: string; queue: string; name: string; status: string }> };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Queues</h1>
        <p className="text-sm text-muted-foreground">Enterprise job queues and dead-letter monitoring</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Queue Depth</CardTitle></CardHeader>
          <CardContent>{isLoading ? <Skeleton className="h-8 w-16" /> : <p className="text-3xl font-bold">{d?.depth ?? 0}</p>}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Dead Letter</CardTitle></CardHeader>
          <CardContent>{isLoading ? <Skeleton className="h-8 w-16" /> : <p className="text-3xl font-bold">{d?.deadLetter ?? 0}</p>}</CardContent>
        </Card>
      </div>
    </div>
  );
}
