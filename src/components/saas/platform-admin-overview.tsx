"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlatformMetrics, usePlatformRevenue } from "@/hooks/saas";

function formatMoney(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export function PlatformAdminOverviewContent() {
  const { data: metrics, isLoading } = usePlatformMetrics();
  const { data: revenue } = usePlatformRevenue();

  const stats = [
    { label: "Daily Active Users", value: metrics?.dau },
    { label: "Monthly Active Users", value: metrics?.mau },
    { label: "Organizations", value: metrics?.organizations },
    { label: "Meetings", value: metrics?.meetings },
    { label: "Active Subscriptions", value: metrics?.activeSubscriptions },
    { label: "Revenue", value: metrics ? formatMoney(metrics.revenueCents) : undefined },
    { label: "Storage (GB)", value: metrics?.storageGb?.toFixed(1) },
    { label: "API Requests (mo)", value: metrics?.apiRequests },
    { label: "MRR", value: revenue ? formatMoney(revenue.mrrCents) : undefined },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Platform Dashboard</h1>
        <p className="text-sm text-muted-foreground">NearMeet SaaS platform metrics and growth</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <p className="text-2xl font-bold">{stat.value ?? "—"}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
