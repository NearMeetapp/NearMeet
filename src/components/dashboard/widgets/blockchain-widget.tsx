"use client";

import { Shield } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { featureFlags } from "@/config/features";
import { nearConfig, nearNetwork } from "@/config/near";
import { NetworkBadge } from "@/components/auth/network-badge";
import { ExplorerLink } from "@/components/blockchain/explorer-link";

interface BlockchainWidgetProps {
  loading?: boolean;
}

export function BlockchainWidget({ loading }: BlockchainWidgetProps) {
  if (!featureFlags.smartContract) return null;

  return (
    <Card variant="glass">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <Shield className="h-4 w-4" />
          NEAR Blockchain
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {loading ? (
          <div className="h-16 animate-pulse rounded-md bg-muted" />
        ) : (
          <>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Network</span>
              <NetworkBadge network={nearNetwork} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Contract</p>
              <p className="mt-0.5 break-all font-mono text-xs">
                {nearConfig.contractId ?? "Not configured"}
              </p>
            </div>
            {nearConfig.contractId && (
              <ExplorerLink
                network={nearNetwork}
                type="contract"
                id={nearConfig.contractId}
                label="View Contract"
                className="w-full"
              />
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
