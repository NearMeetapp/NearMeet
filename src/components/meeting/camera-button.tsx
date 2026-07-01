"use client";

import { Video, VideoOff } from "lucide-react";
import { controlBarButtonVariants } from "@/lib/cva";
import { cn } from "@/lib/utils";

export interface CameraButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  enabled?: boolean;
  size?: "sm" | "default" | "lg";
}

export function CameraButton({
  enabled = true,
  size = "default",
  className,
  disabled,
  ...props
}: CameraButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={enabled ? "Turn off camera" : "Turn on camera"}
      aria-pressed={!enabled}
      className={cn(
        controlBarButtonVariants({
          variant: enabled ? "default" : "danger",
          size,
        }),
        className,
      )}
      {...props}
    >
      {enabled ? (
        <Video className="h-5 w-5" aria-hidden="true" />
      ) : (
        <VideoOff className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}
