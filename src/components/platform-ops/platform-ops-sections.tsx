"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useRegions } from "@/hooks/platform-ops";

export function PlatformRegionsContent() {
  const { data, isLoading } = useRegions();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Regions</h1>
        <p className="text-sm text-muted-foreground">Multi-region deployment and geo routing</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Primary: {data?.primary ?? "—"}</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : (
            <div className="divide-y text-sm">
              {data?.regions?.map((r) => (
                <div key={r.id} className="flex justify-between py-3">
                  <div>
                    <p className="font-medium">{r.name}</p>
                    <p className="text-muted-foreground">{r.endpoint}</p>
                  </div>
                  <div className="text-right">
                    <p>{r.role}</p>
                    <p className="text-muted-foreground">{r.isActive ? "Active" : "Inactive"}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function PlatformOpsPlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Card>
        <CardContent className="py-8 text-sm text-muted-foreground">
          Data available via platform operations API endpoints under <code>/api/platform/*</code>.
        </CardContent>
      </Card>
    </div>
  );
}
