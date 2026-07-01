"use client";

import { LogIn } from "lucide-react";
import { LoadingButton, type LoadingButtonProps } from "@/components/common/loading-button";
import { cn } from "@/lib/utils";

export type JoinMeetingButtonProps = LoadingButtonProps;

export function JoinMeetingButton({
  children = "Join Meeting",
  variant = "default",
  className,
  ...props
}: JoinMeetingButtonProps) {
  return (
    <LoadingButton variant={variant} className={cn(className)} aria-label="Join meeting" {...props}>
      <LogIn className="h-4 w-4" aria-hidden="true" />
      {children}
    </LoadingButton>
  );
}
