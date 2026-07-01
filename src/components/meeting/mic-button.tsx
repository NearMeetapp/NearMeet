"use client";

import { Mic, MicOff } from "lucide-react";
import { controlBarButtonVariants } from "@/lib/cva";
import { cn } from "@/lib/utils";

export interface MicButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  enabled?: boolean;
  size?: "sm" | "default" | "lg";
}

export function MicButton({
  enabled = true,
  size = "default",
  className,
  disabled,
  ...props
}: MicButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={enabled ? "Mute microphone" : "Unmute microphone"}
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
        <Mic className="h-5 w-5" aria-hidden="true" />
      ) : (
        <MicOff className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}
