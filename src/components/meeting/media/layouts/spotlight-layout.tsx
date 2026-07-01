"use client";

import { memo } from "react";

import { useParticipantGridStore } from "@/stores/participant-grid.store";
import { cn } from "@/lib/utils";
import { SpeakerLayout } from "./speaker-layout";
import { GalleryLayout } from "./gallery-layout";

export interface SpotlightLayoutProps {
  className?: string;
}

export const SpotlightLayout = memo(function SpotlightLayout({ className }: SpotlightLayoutProps) {
  const focusedId = useParticipantGridStore((s) => s.focusedParticipantId);

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)} aria-label="Spotlight view">
      {focusedId ? (
        <SpeakerLayout />
      ) : (
        <GalleryLayout />
      )}
    </div>
  );
});
