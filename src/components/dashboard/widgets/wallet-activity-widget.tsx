"use client";

import { Laptop, Monitor, Smartphone, Wallet } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/utils/date";

import type { WalletActivity } from "@/types/dashboard.types";

const deviceIcons: Record<string, React.ElementType> = {
  DESKTOP: Monitor,
  MOBILE: Smartphone,
  TABLET: Laptop,
};

interface WalletActivityWidgetProps {
  data?: WalletActivity;
  loading?: boolean;
  className?: string;
}

export function WalletActivityWidget({ data, loading, className }: WalletActivityWidgetProps) {
  return (
    <Card variant="glass" className={cn(className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Wallet className="h-4 w-4" />
          Wallet Activity
        </CardTitle>
        <CardDescription>Connection and session overview</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Wallet Connected</p>
            {loading ? (
              <Skeleton className="mt-1 h-5 w-12" />
            ) : (
              <p className="mt-1 text-sm font-semibold text-success">
                {data?.walletConnected ? "Yes" : "No"}
              </p>
            )}
          </div>
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Session Count</p>
            {loading ? (
              <Skeleton className="mt-1 h-5 w-8" />
            ) : (
              <p className="mt-1 text-sm font-semibold tabular-nums">{data?.sessionCount ?? 0}</p>
            )}
          </div>
        </div>
        <div className="rounded-lg border p-3">
          <p className="text-xs text-muted-foreground">Last Login</p>
          {loading ? (
            <Skeleton className="mt-1 h-5 w-32" />
          ) : (
            <p className="mt-1 text-sm">
              {data?.lastLogin ? formatDateTime(data.lastLogin) : "Never"}
            </p>
          )}
        </div>
        <div>
          <p className="mb-2 text-xs font-medium text-muted-foreground">Recent Devices</p>
          {loading ? (
            <Skeleton className="h-16 w-full" />
          ) : data?.recentDevices.length ? (
            <ul className="space-y-2">
              {data.recentDevices.map((d) => {
                const Icon = deviceIcons[d.type] ?? Monitor;
                return (
                  <li key={d.label} className="flex items-center gap-2 text-sm">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <span className="flex-1 truncate">{d.label}</span>
                    <span className="text-xs text-muted-foreground">{d.type}</span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No devices recorded</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
