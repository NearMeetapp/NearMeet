"use client";

import { memo } from "react";
import { User } from "lucide-react";

import { cn } from "@/lib/utils";

export interface VideoPlaceholderProps {
  name: string;
  walletAddress?: string;
  size?: "sm" | "md" | "lg";
  subtitle?: string;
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

export const VideoPlaceholder = memo(function VideoPlaceholder({
  name,
  walletAddress,
  size = "md",
  subtitle,
  className,
}: VideoPlaceholderProps) {
  const avatarSize =
    size === "sm"
      ? "h-14 w-14 text-base"
      : size === "lg"
        ? "h-28 w-28 text-3xl"
        : "h-20 w-20 text-xl";
  const label = initials(walletAddress ? walletAddress.slice(0, 8) : name);

  return (
    <div
      className={cn(
        "meeting-tile-off flex h-full w-full flex-col items-center justify-center",
        className,
      )}
      aria-label={subtitle ?? `${name} camera off`}
    >
      <div
        className={cn(
          "flex items-center justify-center rounded-full bg-[#5d7366] font-medium text-[#f3f6f4] shadow-lg",
          avatarSize,
        )}
      >
        {label || <User className="h-8 w-8" />}
      </div>
      {subtitle && <p className="mt-4 text-sm text-white/85">{subtitle}</p>}
    </div>
  );
});
