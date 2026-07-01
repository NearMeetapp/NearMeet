"use client";

import { memo } from "react";
import { VideoOff } from "lucide-react";

import { cn } from "@/lib/utils";

export interface CameraPlaceholderProps {
  message?: string;
  className?: string;
}

export const CameraPlaceholder = memo(function CameraPlaceholder({
  message = "Camera off",
  className,
}: CameraPlaceholderProps) {
  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center gap-2 bg-muted/30 text-muted-foreground",
        className,
      )}
      aria-label={message}
    >
      <VideoOff className="h-8 w-8" aria-hidden="true" />
      <span className="text-xs">{message}</span>
    </div>
  );
});
