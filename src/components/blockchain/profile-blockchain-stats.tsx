"use client";

import * as React from "react";
import { Users, Video, ShieldCheck } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { featureFlags } from "@/config/features";
import { LoadingState } from "@/components/common/loading-state";
import type { NearProfileStats } from "@/types/near.types";

interface ProfileBlockchainStatsProps {
  className?: string;
}

export function ProfileBlockchainStats({ className }: ProfileBlockchainStatsProps) {
  const [stats, setStats] = React.useState<NearProfileStats | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!featureFlags.smartContract) {
      setLoading(false);
      return;
    }
    void fetch("/api/near/history")
      .then((r) => r.json())
      .then((payload) => {
        const data = payload.data?.stats;
        if (data) {
          setStats({
            verifiedMeetings: data.verifiedMeetings ?? 0,
            hostedMeetings: data.onChainHosted ?? data.hostedMeetings ?? 0,
            attendanceCount: data.attendanceCount ?? 0,
            walletReputation: data.walletReputation ?? null,
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (!featureFlags.smartContract) return null;

  return (
    <Card variant="glass" className={className}>
      <CardHeader>
        <CardTitle className="text-base">On-chain Activity</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <LoadingState variant="card" rows={2} />
        ) : (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Verified Meetings</p>
                <p className="font-semibold">{stats?.verifiedMeetings ?? 0}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Video className="h-4 w-4 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Hosted on-chain</p>
                <p className="font-semibold">{stats?.hostedMeetings ?? 0}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Attendance Records</p>
                <p className="font-semibold">{stats?.attendanceCount ?? 0}</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Wallet Reputation</p>
              <p className="font-semibold text-muted-foreground">Coming soon</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
