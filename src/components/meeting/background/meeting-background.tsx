"use client";

import { memo } from "react";

import { cn } from "@/lib/utils";

export const MeetingBackground = memo(function MeetingBackground({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#1e2420]",
        className,
      )}
      aria-hidden
    >
      <div className="meeting-stage-bg absolute inset-0" />
    </div>
  );
});

export const MeetingWallpaper = memo(function MeetingWallpaper() {
  return null;
});
