"use client";

import { MonitorUp, MonitorX } from "lucide-react";
import { controlBarButtonVariants } from "@/lib/cva";
import { cn } from "@/lib/utils";

export interface ScreenShareButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  sharing?: boolean;
  size?: "sm" | "default" | "lg";
}

export function ScreenShareButton({
  sharing = false,
  size = "default",
  className,
  disabled,
  ...props
}: ScreenShareButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={sharing ? "Stop screen sharing" : "Share screen"}
      aria-pressed={sharing}
      className={cn(
        controlBarButtonVariants({
          variant: sharing ? "active" : "default",
          size,
        }),
        className,
      )}
      {...props}
    >
      {sharing ? (
        <MonitorX className="h-5 w-5" aria-hidden="true" />
      ) : (
        <MonitorUp className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}
