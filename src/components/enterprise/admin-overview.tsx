"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useActiveOrganization, useUsage, useQuotas, useAnnouncements } from "@/hooks/enterprise";

export function AdminOverviewContent() {
  const { organization, organizationId } = useActiveOrganization();
  const { data: analytics, isLoading: analyticsLoading } = useUsage(organizationId);
  const { data: quotas, isLoading: quotasLoading } = useQuotas(organizationId);
  const { data: announcements } = useAnnouncements(organizationId);

  if (!organizationId) {
    return (
      <p className="text-muted-foreground text-sm">Select or create an organization to manage settings.</p>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{organization?.name ?? "Organization"} Admin</h1>
        <p className="text-muted-foreground text-sm">Enterprise workspace overview and health</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Meetings (30d)", value: analytics?.meetingsCount },
          { label: "Members", value: analytics?.memberCount },
          { label: "AI Tokens", value: analytics?.aiTokensUsed },
          { label: "Health Score", value: analytics?.healthScore ? `${analytics.healthScore}%` : undefined },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
            </CardHeader>
            <CardContent>
              {analyticsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <p className="text-2xl font-bold">{stat.value ?? "—"}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Usage Quotas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {quotasLoading ? (
              <Skeleton className="h-20 w-full" />
            ) : quotas ? (
              <>
                <p>Members: {quotas.members.used} / {quotas.members.limit}</p>
                <p>Storage: {quotas.storage.usedGb.toFixed(1)} / {quotas.storage.limitGb} GB</p>
                <p>AI Requests: {quotas.ai.usedRequests} / {quotas.ai.maxRequests}</p>
              </>
            ) : null}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Announcements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {announcements?.length ? (
              announcements.slice(0, 3).map((a) => (
                <div key={a.id} className="border-b pb-2 last:border-0">
                  <p className="font-medium">{a.title}</p>
                  <p className="text-muted-foreground line-clamp-2">{a.body}</p>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground">No active announcements</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
