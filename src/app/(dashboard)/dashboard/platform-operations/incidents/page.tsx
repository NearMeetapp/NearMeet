"use client";

import { useIncidents } from "@/hooks/platform-ops";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function PlatformOpsIncidentsPage() {
  const { data, isLoading } = useIncidents();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Incidents</h1>
        <p className="text-sm text-muted-foreground">Active incidents and status timeline</p>
      </div>
      <Card>
        <CardHeader><CardTitle>Active</CardTitle></CardHeader>
        <CardContent className="text-sm">
          {isLoading ? <Skeleton className="h-24 w-full" /> : data?.length ? (
            data.map((i) => (
              <div key={i.id} className="py-3 border-b last:border-0">
                <p className="font-medium">{i.title}</p>
                <p className="text-muted-foreground">{i.severity} · {i.status}</p>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground">No active incidents.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
