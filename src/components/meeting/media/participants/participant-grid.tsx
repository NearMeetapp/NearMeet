"use client";

import { memo } from "react";

import { useParticipantGridStore } from "@/stores/participant-grid.store";
import { cn } from "@/lib/utils";
import { GalleryLayout } from "../layouts/gallery-layout";
import { SpeakerLayout } from "../layouts/speaker-layout";
import { SpotlightLayout } from "../layouts/spotlight-layout";

export interface ParticipantGridProps {
  className?: string;
}

export const ParticipantGrid = memo(function ParticipantGrid({ className }: ParticipantGridProps) {
  const layoutMode = useParticipantGridStore((s) => s.layoutMode);

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
      {layoutMode === "gallery" && <GalleryLayout />}
      {layoutMode === "speaker" && <SpeakerLayout />}
      {layoutMode === "spotlight" && <SpotlightLayout />}
      {layoutMode === "sidebar" && <SpeakerLayout className="lg:flex-row-reverse" />}
    </div>
  );
});
