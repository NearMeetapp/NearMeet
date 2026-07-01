"use client";

import { memo } from "react";
import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { MediaErrorInfo } from "@/types/media.types";
import { cn } from "@/lib/utils";

export interface MediaErrorCardProps {
  error: MediaErrorInfo;
  onRetry?: () => void;
  className?: string;
}

export const MediaErrorCard = memo(function MediaErrorCard({
  error,
  onRetry,
  className,
}: MediaErrorCardProps) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4",
        className,
      )}
      role="alert"
    >
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{error.message}</p>
        {error.recoverable && onRetry && (
          <Button type="button" variant="outline" size="sm" className="mt-2" onClick={onRetry}>
            Try again
          </Button>
        )}
      </div>
    </div>
  );
});

export interface PermissionDialogProps {
  device: "camera" | "microphone" | "screen";
  open?: boolean;
  onDismiss?: () => void;
  className?: string;
}

export const PermissionDialog = memo(function PermissionDialog({
  device,
  open = true,
  onDismiss,
  className,
}: PermissionDialogProps) {
  if (!open) return null;

  const label = device === "screen" ? "screen sharing" : device;

  return (
    <div
      className={cn(
        "rounded-lg border bg-card p-4 shadow-lg",
        className,
      )}
      role="dialog"
      aria-labelledby="permission-title"
    >
      <h3 id="permission-title" className="text-sm font-semibold">
        Allow {label} access
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        NearMeet needs permission to use your {label}. Check your browser settings and try again.
      </p>
      {onDismiss && (
        <Button type="button" variant="outline" size="sm" className="mt-3" onClick={onDismiss}>
          Dismiss
        </Button>
      )}
    </div>
  );
});
