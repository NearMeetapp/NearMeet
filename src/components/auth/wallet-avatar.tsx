"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export interface WalletAvatarProps {
  address?: string | null;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
};

export function formatWalletAddress(address: string, chars = 4): string {
  if (address.length <= chars * 2 + 3) return address;
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

export function WalletAvatar({ address, className, size = "md" }: WalletAvatarProps) {
  const initials = address ? address.slice(0, 2).toUpperCase() : "?";

  return (
    <Avatar className={cn(sizeClasses[size], className)}>
      <AvatarFallback className="bg-primary/10 font-mono font-semibold text-primary">
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
