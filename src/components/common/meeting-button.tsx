"use client";

import { Video } from "lucide-react";
import { LoadingButton, type LoadingButtonProps } from "@/components/common/loading-button";
import { cn } from "@/lib/utils";

export interface MeetingButtonProps extends LoadingButtonProps {
  icon?: boolean;
}

export function MeetingButton({
  children = "Start Meeting",
  icon = true,
  variant = "meeting",
  className,
  ...props
}: MeetingButtonProps) {
  return (
    <LoadingButton
      variant={variant}
      className={cn(className)}
      aria-label={typeof children === "string" ? children : "Start meeting"}
      {...props}
    >
      {icon && <Video className="h-4 w-4" aria-hidden="true" />}
      {children}
    </LoadingButton>
  );
}
