"use client";

import { memo } from "react";
import { Grid3X3, LayoutPanelLeft, Maximize2, Pin } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useVideoLayout } from "@/hooks/meeting/media/use-video-layout";
import type { LayoutViewMode } from "@/types/media.types";
import { cn } from "@/lib/utils";

const MODES: { mode: LayoutViewMode; label: string; icon: typeof Grid3X3 }[] = [
  { mode: "gallery", label: "Gallery", icon: Grid3X3 },
  { mode: "speaker", label: "Speaker", icon: Maximize2 },
  { mode: "spotlight", label: "Spotlight", icon: Pin },
  { mode: "sidebar", label: "Sidebar", icon: LayoutPanelLeft },
];

export interface LayoutSwitcherProps {
  className?: string;
}

export const LayoutSwitcher = memo(function LayoutSwitcher({ className }: LayoutSwitcherProps) {
  const { layoutMode, switchLayout } = useVideoLayout();

  return (
    <TooltipProvider delayDuration={300}>
      <div
        className={cn("flex items-center gap-1", className)}
        role="toolbar"
        aria-label="Layout options"
      >
        {MODES.map(({ mode, label, icon: Icon }) => (
          <Tooltip key={mode}>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant={layoutMode === mode ? "secondary" : "ghost"}
                size="icon"
                className="h-8 w-8 rounded-full"
                aria-label={`${label} view`}
                aria-pressed={layoutMode === mode}
                onClick={() => switchLayout(mode)}
              >
                <Icon className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
});
