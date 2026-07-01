"use client";

import { Loader2, Wifi, WifiOff } from "lucide-react";

import { cn } from "@/lib/utils";
import type { WalletConnectionStatus } from "@/components/providers/wallet-provider";

export interface ConnectionStatusProps {
  status: WalletConnectionStatus;
  className?: string;
}

const STATUS_CONFIG: Record<
  WalletConnectionStatus,
  { label: string; color: string; pulse?: boolean }
> = {
  disconnected: { label: "Disconnected", color: "text-muted-foreground" },
  connecting: { label: "Connecting...", color: "text-amber-500", pulse: true },
  connected: { label: "Connected", color: "text-blue-500" },
  signing: { label: "Awaiting signature...", color: "text-amber-500", pulse: true },
  authenticating: { label: "Authenticating...", color: "text-amber-500", pulse: true },
  authenticated: { label: "Authenticated", color: "text-green-500" },
  error: { label: "Error", color: "text-destructive" },
};

export function ConnectionStatus({ status, className }: ConnectionStatusProps) {
  const config = STATUS_CONFIG[status];
  const Icon = status === "disconnected" || status === "error" ? WifiOff : Wifi;
  const showSpinner = config.pulse;

  return (
    <div className={cn("flex items-center gap-2 text-sm", config.color, className)}>
      {showSpinner ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <Icon className="h-4 w-4" aria-hidden="true" />
      )}
      <span>{config.label}</span>
    </div>
  );
}
