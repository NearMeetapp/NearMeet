"use client";

import { memo } from "react";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

export interface MediaLoadingProps {
  label?: string;
  className?: string;
}

export const MediaLoading = memo(function MediaLoading({
  label = "Loading media…",
  className,
}: MediaLoadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 text-muted-foreground",
        className,
      )}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <Loader2 className="h-6 w-6 animate-spin motion-reduce:animate-none" aria-hidden="true" />
      <span className="text-xs">{label}</span>
    </div>
  );
});
