"use client";

import { memo } from "react";
import { Maximize, Minimize, PictureInPicture2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { usePictureInPicture } from "@/hooks/meeting/experience/use-picture-in-picture";
import { useFullscreen } from "@/hooks/meeting/experience/use-fullscreen";
import { cn } from "@/lib/utils";

export const PictureInPictureButton = memo(function PictureInPictureButton({
  className,
}: {
  className?: string;
}) {
  const { isActive, isSupported, toggle } = usePictureInPicture();

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={cn("meeting-control-btn", isActive && "meeting-control-btn-active", className)}
            onClick={toggle}
            disabled={!isSupported}
            aria-label={isActive ? "Exit picture-in-picture" : "Enter picture-in-picture"}
            aria-pressed={isActive}
          >
            <PictureInPicture2 className="h-5 w-5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {isSupported ? "Picture-in-picture (PiP)" : "PiP not supported"}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

export const FullscreenButton = memo(function FullscreenButton({
  className,
}: {
  className?: string;
}) {
  const { fullscreen, toggle, isSupported } = useFullscreen();

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={cn(
              "meeting-control-btn",
              fullscreen && "meeting-control-btn-active",
              className,
            )}
            onClick={toggle}
            disabled={!isSupported}
            aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            aria-pressed={fullscreen}
          >
            {fullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{fullscreen ? "Exit fullscreen (F)" : "Fullscreen (F)"}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});
