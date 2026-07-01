"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useSaasUsage } from "@/hooks/saas";
import { useActiveOrganization } from "@/hooks/enterprise";

const METRICS = [
  { key: "meetingMinutes", label: "Meeting minutes", limitKey: "maxMeetings" },
  { key: "storageGb", label: "Storage (GB)", limitKey: "storageGb" },
  { key: "aiTokens", label: "AI tokens", limitKey: "aiCredits" },
  { key: "apiRequests", label: "API requests", limitKey: "apiRequests" },
  { key: "recordingHours", label: "Recording hours", limitKey: "recordingHours" },
] as const;

export function UsageDashboardContent() {
  const { organizationId } = useActiveOrganization();
  const { data: usage, isLoading } = useSaasUsage(organizationId);

  if (!organizationId) {
    return <p className="text-sm text-muted-foreground">Select an organization to view usage.</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Usage Dashboard</h1>
        <p className="text-sm text-muted-foreground">Current billing period consumption vs plan limits</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {METRICS.map(({ key, label, limitKey }) => {
          const used = usage?.[key] ?? 0;
          const limit = usage?.limits[limitKey] ?? 0;
          const pct = usage?.percentUsed[key] ?? 0;
          return (
            <Card key={key}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">{label}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {isLoading ? (
                  <Skeleton className="h-8 w-full" />
                ) : (
                  <>
                    <div className="flex justify-between text-sm">
                      <span>{used.toLocaleString()} used</span>
                      <span className="text-muted-foreground">
                        {limit < 0 ? "Unlimited" : `${limit.toLocaleString()} limit`}
                      </span>
                    </div>
                    {limit >= 0 && <Progress value={pct} className="h-2" />}
                    {pct >= 90 && limit >= 0 && (
                      <p className="text-xs text-amber-600">Approaching limit — consider upgrading.</p>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
