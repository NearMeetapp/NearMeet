"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface NetworkBadgeProps {
  network?: string;
  className?: string;
}

export function NetworkBadge({ network = "mainnet", className }: NetworkBadgeProps) {
  const isMainnet = network === "mainnet";

  return (
    <Badge
      variant="outline"
      className={cn(
        "font-mono text-xs uppercase",
        isMainnet
          ? "border-[hsl(var(--near-brand)/0.55)] text-[hsl(160_84%_30%)] dark:text-[hsl(var(--near-brand))]"
          : "border-amber-500/50 text-amber-600",
        className,
      )}
    >
      NEAR {network}
    </Badge>
  );
}
