"use client";

import { Crown } from "lucide-react";
import { LoadingButton, type LoadingButtonProps } from "@/components/common/loading-button";
import { cn } from "@/lib/utils";

export interface HostActionButtonProps extends LoadingButtonProps {
  hostOnly?: boolean;
}

export function HostActionButton({
  children,
  hostOnly = true,
  variant = "outline",
  disabled,
  className,
  ...props
}: HostActionButtonProps) {
  return (
    <LoadingButton
      variant={variant}
      disabled={disabled}
      className={cn(hostOnly && "border-warning/30 text-warning", className)}
      aria-label={typeof children === "string" ? `Host action: ${children}` : "Host action"}
      {...props}
    >
      {hostOnly && <Crown className="h-4 w-4" aria-hidden="true" />}
      {children}
    </LoadingButton>
  );
}
