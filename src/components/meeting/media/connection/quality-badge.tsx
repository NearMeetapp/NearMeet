"use client";

import { memo } from "react";

import { NetworkQualityBadge } from "@/components/meeting/network-quality-badge";
import type { ConnectionQualityLevel } from "@/types/media.types";
import { cn } from "@/lib/utils";

export interface QualityBadgeProps {
  quality: ConnectionQualityLevel;
  compact?: boolean;
  className?: string;
}

const mapQuality = (
  q: ConnectionQualityLevel,
): "excellent" | "good" | "fair" | "poor" | "unknown" => {
  if (q === "lost") return "poor";
  if (q === "excellent" || q === "good" || q === "fair" || q === "poor") return q;
  return "unknown";
};

export const QualityBadge = memo(function QualityBadge({
  quality,
  compact = false,
  className,
}: QualityBadgeProps) {
  if (compact) {
    return (
      <span
        className={cn("flex gap-0.5", className)}
        aria-label={`Connection quality: ${quality}`}
      >
        {[1, 2, 3].map((bar) => (
          <span
            key={bar}
            className={cn(
              "w-0.5 rounded-full bg-white/80",
              bar === 1 && "h-1.5",
              bar === 2 && "h-2",
              bar === 3 && "h-2.5",
              (quality === "poor" || quality === "lost") && bar > 1 && "opacity-30",
              quality === "fair" && bar > 2 && "opacity-30",
              quality === "unknown" && "opacity-30",
            )}
          />
        ))}
      </span>
    );
  }

  return <NetworkQualityBadge quality={mapQuality(quality)} className={className} />;
});

export const ConnectionIndicator = QualityBadge;
