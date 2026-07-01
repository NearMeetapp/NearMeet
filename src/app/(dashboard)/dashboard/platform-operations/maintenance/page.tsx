"use client";

import { useMaintenance } from "@/hooks/platform-ops";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function PlatformOpsMaintenancePage() {
  const { data, isLoading } = useMaintenance();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Maintenance</h1>
        <p className="text-sm text-muted-foreground">Scheduled maintenance windows</p>
      </div>
      <Card>
        <CardHeader><CardTitle>Scheduled</CardTitle></CardHeader>
        <CardContent className="text-sm">
          {isLoading ? <Skeleton className="h-24 w-full" /> : data?.scheduled?.length ? (
            data.scheduled.map((m) => (
              <div key={m.id} className="py-3 border-b last:border-0">
                <p className="font-medium">{m.title}</p>
                <p className="text-muted-foreground">{new Date(m.startsAt).toLocaleString()} – {new Date(m.endsAt).toLocaleString()}</p>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground">No maintenance scheduled.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
