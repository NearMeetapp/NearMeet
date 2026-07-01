"use client";

import { ConnectionStatus } from "@/components/auth/connection-status";
import { NetworkBadge } from "@/components/auth/network-badge";
import { useWallet } from "@/hooks/use-wallet";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export interface WalletStatusProps {
  className?: string;
  showNetwork?: boolean;
}

export function WalletStatus({ className, showNetwork = true }: WalletStatusProps) {
  const wallet = useWallet();
  const { isAuthenticated } = useAuth();

  const status = isAuthenticated ? "authenticated" : wallet.status;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <ConnectionStatus status={status} />
      {wallet.accountId && (
        <p className="font-mono text-xs text-muted-foreground">{wallet.accountId}</p>
      )}
      {showNetwork && <NetworkBadge network={wallet.network} />}
    </div>
  );
}
