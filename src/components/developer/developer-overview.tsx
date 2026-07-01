"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDeveloperPortal } from "@/hooks/platform";

export function DeveloperOverview() {
  const { data: overview, isLoading } = useDeveloperPortal();

  if (isLoading) return <p className="text-sm text-muted-foreground">Loading...</p>;

  const stats = overview as {
    apps?: number;
    keys?: number;
    webhooks?: number;
    installs?: number;
  } | undefined;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[
        { label: "Applications", value: stats?.apps ?? 0 },
        { label: "API Keys", value: stats?.keys ?? 0 },
        { label: "Webhooks", value: stats?.webhooks ?? 0 },
        { label: "Plugins", value: stats?.installs ?? 0 },
      ].map((s) => (
        <Card key={s.label} variant="glass">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{s.label}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tabular-nums">{s.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
