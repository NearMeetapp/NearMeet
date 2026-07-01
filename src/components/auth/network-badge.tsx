"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface NetworkBadgeProps {
  network?: string;
  className?: string;
}

export function NetworkBadge({ network = "testnet", className }: NetworkBadgeProps) {
  const isMainnet = network === "mainnet";

  return (
    <Badge
      variant="outline"
      className={cn(
        "font-mono text-xs uppercase",
        isMainnet ? "border-green-500/50 text-green-600" : "border-amber-500/50 text-amber-600",
        className,
      )}
    >
      NEAR {network}
    </Badge>
  );
}
