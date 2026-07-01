"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useActiveOrganization, useUsage, useQuotas } from "@/hooks/enterprise";

export default function AdminUsagePage() {
  const { organizationId } = useActiveOrganization();
  const { data: analytics, isLoading: a } = useUsage(organizationId);
  const { data: quotas, isLoading: q } = useQuotas(organizationId);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Usage & Quotas</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Analytics (30d)</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-1">
            {a ? (
              <Skeleton className="h-24" />
            ) : analytics && (
              <>
                <p>Meetings: {analytics.meetingsCount}</p>
                <p>Participants: {analytics.participantsTotal}</p>
                <p>Minutes: {analytics.minutesTotal}</p>
                <p>Emails: {analytics.emailsSent}</p>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Quotas</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-1">
            {q ? (
              <Skeleton className="h-24" />
            ) : quotas && (
              <>
                <p>Members: {quotas.members.used}/{quotas.members.limit}</p>
                <p>AI: {quotas.ai.usedRequests}/{quotas.ai.maxRequests}</p>
                <p>Storage: {quotas.storage.usedGb}/{quotas.storage.limitGb} GB</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
