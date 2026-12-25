"use client";

import { memo } from "react";
import { AnimatePresence } from "framer-motion";

import { useParticipantsMedia } from "@/hooks/meeting/media/use-participants";
import { useParticipantGridStore } from "@/stores/participant-grid.store";
import { cn } from "@/lib/utils";
import { ParticipantTile } from "../tiles/participant-tile";
import { Button } from "@/components/ui/button";

export interface GalleryLayoutProps {
  className?: string;
}

export const GalleryLayout = memo(function GalleryLayout({ className }: GalleryLayoutProps) {
  const { pagedTracks, gridConfig, totalPages } = useParticipantsMedia();
  const currentPage = useParticipantGridStore((s) => s.currentPage);
  const setCurrentPage = useParticipantGridStore((s) => s.setCurrentPage);

  const { columns, rows, gap } = gridConfig;

  const single = pagedTracks.length <= 1;

  return (
    <div
      className={cn("flex min-h-0 flex-1 flex-col items-center justify-center gap-3", className)}
    >
      <div
        className={cn(
          "grid min-h-0 w-full auto-rows-fr",
          single
            ? "mx-auto aspect-video max-h-[calc(100dvh-11rem)] w-[min(100%,calc((100dvh-11rem)*16/9))]"
            : "h-full max-h-[calc(100dvh-11rem)] flex-1",
        )}
        style={{
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
          gap: `${gap}px`,
        }}
        role="grid"
        aria-label="Participant gallery"
      >
        <AnimatePresence mode="popLayout">
          {pagedTracks.map((trackRef) => (
            <ParticipantTile
              key={`${trackRef.participant?.identity}-${trackRef.source}`}
              trackRef={trackRef}
            />
          ))}
        </AnimatePresence>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage <= 0}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            Previous
          </Button>
          <span className="text-xs text-muted-foreground">
            Page {currentPage + 1} of {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages - 1}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
});
