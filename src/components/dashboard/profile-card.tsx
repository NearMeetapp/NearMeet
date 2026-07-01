"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";

import { CopyAddressButton } from "@/components/auth/copy-address-button";
import { NetworkBadge } from "@/components/auth/network-badge";
import { WalletAvatar, formatWalletAddress } from "@/components/auth/wallet-avatar";
import { LoadingState } from "@/components/common/loading-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useProfileQuery } from "@/hooks/queries/use-analytics-query";
import { useAuth } from "@/hooks/use-auth";
import { nearConfig } from "@/config/near";
import { cn } from "@/lib/utils";
import { formatDate } from "@/utils/date";

interface ProfileCardProps {
  className?: string;
}

export function ProfileCard({ className }: ProfileCardProps) {
  const { user } = useAuth();
  const { data: profile, isLoading } = useProfileQuery(user?.walletAddress);

  if (!user?.walletAddress) return null;

  const explorerUrl = `${nearConfig.explorerUrl}/address/${user.walletAddress}`;

  return (
    <Card variant="glass" className={cn(className)}>
      <CardHeader>
        <div className="flex items-center gap-3">
          <WalletAvatar address={user.walletAddress} size="md" />
          <div>
            <CardTitle className="text-base">
              {profile?.displayName ?? formatWalletAddress(user.walletAddress)}
            </CardTitle>
            <p className="font-mono text-xs text-muted-foreground">{formatWalletAddress(user.walletAddress, 6)}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <LoadingState variant="card" rows={2} />
        ) : (
          <>
            <div className="grid gap-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Wallet Address</p>
                <p className="mt-0.5 break-all font-mono text-xs">{user.walletAddress}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Network</p>
                  <NetworkBadge network={user.network} className="mt-1" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Member Since</p>
                  <p className="mt-1 text-xs">
                    {profile?.memberSince ? formatDate(profile.memberSince) : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Workspace</p>
                  <p className="mt-1 text-xs">{profile?.workspace ?? "Personal"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Role</p>
                  <p className="mt-1 text-xs">{profile?.role ?? "OWNER"}</p>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <CopyAddressButton address={user.walletAddress} />
              <Button variant="outline" size="sm" asChild>
                <a href={explorerUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                  Explorer
                </a>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/profile">Full profile</Link>
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
