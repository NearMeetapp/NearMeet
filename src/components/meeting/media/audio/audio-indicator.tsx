"use client";

import { memo } from "react";
import { Mic, MicOff } from "lucide-react";

import { cn } from "@/lib/utils";

export interface AudioIndicatorProps {
  muted?: boolean;
  speaking?: boolean;
  className?: string;
}

export const AudioIndicator = memo(function AudioIndicator({
  muted = false,
  speaking = false,
  className,
}: AudioIndicatorProps) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full p-1",
        speaking && !muted && "bg-success/20 text-success",
        muted && "bg-destructive/20 text-destructive",
        !speaking && !muted && "bg-muted text-muted-foreground",
        className,
      )}
      aria-label={muted ? "Muted" : speaking ? "Speaking" : "Silent"}
    >
      {muted ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
    </span>
  );
});
