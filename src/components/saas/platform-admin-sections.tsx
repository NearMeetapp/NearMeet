"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlatformHealth, usePlatformSubscriptions } from "@/hooks/saas";

export function PlatformSubscriptionsContent() {
  const { data, isLoading } = usePlatformSubscriptions();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Subscriptions</h1>
        <p className="text-sm text-muted-foreground">All organization subscriptions across the platform</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Active & trialing</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : Array.isArray(data) && data.length ? (
            <div className="divide-y text-sm">
              {(data as Array<{ id: string; status: string; organization?: { name: string }; plan?: { name: string } }>).map((sub) => (
                <div key={sub.id} className="flex justify-between py-3">
                  <span>{sub.organization?.name ?? sub.id}</span>
                  <span>
                    {sub.plan?.name} · {sub.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No subscriptions.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function PlatformHealthContent() {
  const { data, isLoading } = usePlatformHealth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">System Health</h1>
        <p className="text-sm text-muted-foreground">Operational status and incident indicators</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Status</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-8 w-32" />
          ) : (
            <p className="text-2xl font-bold capitalize">{(data as { status?: string })?.status ?? "unknown"}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function PlatformAdminPlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Card>
        <CardContent className="py-8 text-sm text-muted-foreground">
          Operational data for this section is exposed via <code>/api/platform-admin</code> and aggregated from
          existing platform services. Extend with live queries as needed.
        </CardContent>
      </Card>
    </div>
  );
}
