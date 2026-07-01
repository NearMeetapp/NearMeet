"use client";

import { PhoneOff } from "lucide-react";
import { LoadingButton, type LoadingButtonProps } from "@/components/common/loading-button";
import { cn } from "@/lib/utils";

export type LeaveMeetingButtonProps = LoadingButtonProps;

export function LeaveMeetingButton({
  children = "Leave",
  variant = "destructive",
  size = "default",
  className,
  ...props
}: LeaveMeetingButtonProps) {
  return (
    <LoadingButton
      variant={variant}
      size={size}
      className={cn(className)}
      aria-label="Leave meeting"
      {...props}
    >
      <PhoneOff className="h-4 w-4" aria-hidden="true" />
      {children}
    </LoadingButton>
  );
}
