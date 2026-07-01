"use client";

import { useRuntimeConfig } from "@/hooks/platform-ops";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function PlatformOpsRuntimePage() {
  const { data, isLoading } = useRuntimeConfig();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Runtime Configuration</h1>
        <p className="text-sm text-muted-foreground">Live config, maintenance mode, emergency switches</p>
      </div>
      <Card>
        <CardHeader><CardTitle>Flags</CardTitle></CardHeader>
        <CardContent className="text-sm space-y-1">
          <p>Maintenance mode: {data?.flags?.maintenanceMode ? "ON" : "OFF"}</p>
          <p>Read-only mode: {data?.flags?.readOnlyMode ? "ON" : "OFF"}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Configuration</CardTitle></CardHeader>
        <CardContent className="text-sm">
          {isLoading ? <Skeleton className="h-20 w-full" /> : data?.config?.length ? (
            data.config.map((c) => (
              <div key={c.key} className="py-2 border-b last:border-0">
                <p className="font-medium">{c.key}</p>
                <p className="text-muted-foreground truncate">{JSON.stringify(c.value)}</p>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground">No runtime config entries.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
