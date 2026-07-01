"use client";

import Link from "next/link";
import { Building2, ChevronRight, Users } from "lucide-react";

import { formatWalletAddress } from "@/components/auth/wallet-avatar";
import { EmptyState } from "@/components/common/empty-state";
import { LoadingState } from "@/components/common/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useWorkspaceQuery } from "@/hooks/queries/use-workspace-query";
import { cn } from "@/lib/utils";

interface WorkspaceCardProps {
  className?: string;
  compact?: boolean;
}

export function WorkspaceCard({ className, compact = false }: WorkspaceCardProps) {
  const { data: workspace, isLoading } = useWorkspaceQuery();

  if (isLoading) return <LoadingState variant="card" rows={3} className={className} />;

  if (!workspace) {
    return (
      <EmptyState
        icon={Building2}
        title="No workspace"
        description="Create or join a workspace to collaborate."
        className={className}
      />
    );
  }

  const storagePercent = workspace.storageLimitGb
    ? Math.round((workspace.storageUsedGb / workspace.storageLimitGb) * 100)
    : 0;

  return (
    <Card variant="glass" className={cn(className)}>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <Building2 className="h-4 w-4" />
            {workspace.name}
          </CardTitle>
          <CardDescription>
            {workspace.memberCount} members · {workspace.pendingInvites} pending invites
          </CardDescription>
        </div>
        <Badge variant="secondary">{workspace.role}</Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Storage</span>
            <span className="tabular-nums">
              {workspace.storageUsedGb} / {workspace.storageLimitGb} GB
            </span>
          </div>
          <Progress value={storagePercent} aria-label="Workspace storage usage" />
        </div>

        {!compact && workspace.members.length > 0 && (
          <div>
            <p className="mb-2 flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <Users className="h-3.5 w-3.5" />
              Members
            </p>
            <ul className="space-y-2">
              {workspace.members.slice(0, 4).map((m) => (
                <li key={m.id} className="flex items-center justify-between text-sm">
                  <span>{m.displayName ?? formatWalletAddress(m.walletAddress)}</span>
                  <Badge variant="outline" className="text-[10px]">{m.role}</Badge>
                </li>
              ))}
            </ul>
          </div>
        )}

        <Button variant="ghost" size="sm" className="w-full" asChild>
          <Link href="/dashboard/workspace">
            Manage workspace
            <ChevronRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
