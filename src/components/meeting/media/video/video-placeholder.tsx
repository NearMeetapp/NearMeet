"use client";

import { memo } from "react";
import { User } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export interface VideoPlaceholderProps {
  name: string;
  walletAddress?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function walletColor(address?: string): string {
  if (!address) return "bg-primary/20 text-primary";
  const hue = parseInt(address.slice(-4), 16) % 360;
  return `bg-[hsl(${hue}_60%_35%)] text-white`;
}

export const VideoPlaceholder = memo(function VideoPlaceholder({
  name,
  walletAddress,
  size = "md",
  className,
}: VideoPlaceholderProps) {
  const avatarSize = size === "sm" ? "h-12 w-12 text-sm" : size === "lg" ? "h-24 w-24 text-2xl" : "h-16 w-16 text-lg";

  return (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center bg-muted/40",
        className,
      )}
      aria-label={`${name} camera off`}
    >
      <Avatar className={avatarSize}>
        <AvatarFallback className={cn("font-medium", walletColor(walletAddress))}>
          {walletAddress ? initials(walletAddress.slice(0, 8)) : initials(name) || <User className="h-5 w-5" />}
        </AvatarFallback>
      </Avatar>
    </div>
  );
});
