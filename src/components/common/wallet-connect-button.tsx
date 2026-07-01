"use client";

import { Wallet } from "lucide-react";
import { LoadingButton, type LoadingButtonProps } from "@/components/common/loading-button";
import { cn } from "@/lib/utils";

export interface WalletConnectButtonProps extends Omit<LoadingButtonProps, "children"> {
  connected?: boolean;
  accountId?: string | null;
  onConnect?: () => void;
  onDisconnect?: () => void;
}

export function WalletConnectButton({
  connected = false,
  accountId,
  loading = false,
  onConnect,
  onDisconnect,
  className,
  ...props
}: WalletConnectButtonProps) {
  const label = connected
    ? accountId
      ? `${accountId.slice(0, 8)}...${accountId.slice(-4)}`
      : "Connected"
    : "Connect Wallet";

  return (
    <LoadingButton
      variant={connected ? "outline" : "near"}
      loading={loading}
      loadingText="Connecting..."
      onClick={connected ? onDisconnect : onConnect}
      aria-label={connected ? `Wallet connected: ${accountId}` : "Connect NEAR wallet"}
      className={cn("font-medium", className)}
      {...props}
    >
      <Wallet className="h-4 w-4" aria-hidden="true" />
      {label}
    </LoadingButton>
  );
}
