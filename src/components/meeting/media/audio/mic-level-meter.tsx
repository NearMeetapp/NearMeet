"use client";

import { memo } from "react";

import { cn } from "@/lib/utils";

export interface MicLevelMeterProps {
  level: number;
  className?: string;
}

export const MicLevelMeter = memo(function MicLevelMeter({ level, className }: MicLevelMeterProps) {
  const bars = 5;
  const activeBars = Math.round(Math.min(1, Math.max(0, level)) * bars);

  return (
    <div
      className={cn("flex items-end gap-0.5", className)}
      role="meter"
      aria-valuenow={Math.round(level * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Microphone input level"
    >
      {Array.from({ length: bars }, (_, i) => (
        <span
          key={i}
          className={cn(
            "w-1 rounded-full bg-primary transition-all motion-reduce:transition-none",
            i < activeBars ? "bg-primary" : "bg-muted",
          )}
          style={{ height: `${8 + i * 4}px` }}
        />
      ))}
    </div>
  );
});
