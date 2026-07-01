"use client";

import { ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface OnChainBadgeProps {
  verified?: boolean;
  status?: string;
  className?: string;
}

export function OnChainBadge({ verified, status, className }: OnChainBadgeProps) {
  if (!verified && status !== "SUBMITTED" && status !== "PENDING") {
    return null;
  }

  const label =
    verified || status === "CONFIRMED"
      ? "On-chain Verified"
      : status === "SUBMITTED"
        ? "Submitted"
        : status === "FAILED"
          ? "Verification Failed"
          : "Pending Verification";

  const variant =
    verified || status === "CONFIRMED"
      ? "default"
      : status === "FAILED"
        ? "destructive"
        : "secondary";

  return (
    <Badge variant={variant} className={cn("gap-1", className)}>
      <ShieldCheck className="h-3 w-3" />
      {label}
    </Badge>
  );
}
