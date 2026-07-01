"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlatformRevenue } from "@/hooks/saas";

function formatMoney(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export function PlatformRevenueContent() {
  const { data: revenue, isLoading } = usePlatformRevenue();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Revenue Analytics</h1>
        <p className="text-sm text-muted-foreground">MRR, plan distribution, and usage-based metrics</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <p className="text-3xl font-bold">{formatMoney(revenue?.totalRevenueCents ?? 0)}</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>MRR</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <p className="text-3xl font-bold">{formatMoney(revenue?.mrrCents ?? 0)}</p>
            )}
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Plan Distribution</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {isLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : revenue?.planDistribution?.length ? (
            revenue.planDistribution.map((p) => (
              <div key={p.tier} className="flex justify-between">
                <span className="capitalize">{p.tier.toLowerCase()}</span>
                <span className="font-medium">{p.count} orgs</span>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground">No active subscriptions.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
