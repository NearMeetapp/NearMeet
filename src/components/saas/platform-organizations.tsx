"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlatformOrganizations } from "@/hooks/saas";

export function PlatformOrganizationsContent() {
  const { data, isLoading } = usePlatformOrganizations();
  const items = (data as { items?: Array<{ id: string; name: string; slug: string; orgSubscription?: { plan?: { name: string }; status: string } }> })?.items ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Organizations</h1>
        <p className="text-sm text-muted-foreground">All tenant organizations on the platform</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Tenants</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : items.length ? (
            <div className="divide-y text-sm">
              {items.map((org) => (
                <div key={org.id} className="flex justify-between py-3">
                  <div>
                    <p className="font-medium">{org.name}</p>
                    <p className="text-muted-foreground">{org.slug}</p>
                  </div>
                  <div className="text-right">
                    <p>{org.orgSubscription?.plan?.name ?? "No plan"}</p>
                    <p className="capitalize text-muted-foreground">
                      {org.orgSubscription?.status?.toLowerCase() ?? "—"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No organizations found.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
