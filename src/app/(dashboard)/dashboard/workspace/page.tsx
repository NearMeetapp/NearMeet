"use client";

import { ActivityTimeline } from "@/components/dashboard/activity-timeline";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { WorkspaceCard } from "@/components/dashboard/workspace-card";
import { ErrorState } from "@/components/common/error-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useActivityQuery } from "@/hooks/queries/use-activity-query";
import { useWorkspaceQuery } from "@/hooks/queries/use-workspace-query";
import { formatWalletAddress } from "@/components/auth/wallet-avatar";
import { Badge } from "@/components/ui/badge";

export default function WorkspacePage() {
  const { data: workspace, isLoading, isError, refetch } = useWorkspaceQuery();
  const { data: activity = [], isLoading: activityLoading } = useActivityQuery(15);

  if (isError) {
    return (
      <div className="page-container py-8">
        <ErrorState title="Failed to load workspace" message="Could not fetch workspace data." onRetry={() => void refetch()} />
      </div>
    );
  }

  return (
    <div className="page-container space-y-8 py-6 md:py-8">
      <DashboardHeader
        title="Workspace"
        description="Manage members, roles, and storage"
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <WorkspaceCard />

          {workspace && workspace.members.length > 0 && (
            <Card variant="glass">
              <CardHeader>
                <CardTitle className="text-base">Members</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="divide-y">
                  {workspace.members.map((m) => (
                    <li key={m.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="font-medium">{m.displayName ?? formatWalletAddress(m.walletAddress)}</p>
                        <p className="text-xs text-muted-foreground font-mono">{formatWalletAddress(m.walletAddress)}</p>
                      </div>
                      <Badge variant="outline">{m.role}</Badge>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {workspace && workspace.pendingInvites > 0 && (
            <Card variant="glass">
              <CardHeader>
                <CardTitle className="text-base">Pending Invites</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{workspace.pendingInvites} pending</p>
              </CardContent>
            </Card>
          )}
        </div>

        <Card variant="glass">
          <CardHeader>
            <CardTitle className="text-base">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ActivityTimeline items={activity} loading={activityLoading || isLoading} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
