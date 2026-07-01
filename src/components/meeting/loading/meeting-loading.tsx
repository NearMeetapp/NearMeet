"use client";

import { motion } from "framer-motion";
import { Loader2, RefreshCw, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { LOADING_STAGE_LABELS, LOADING_STAGE_ORDER } from "@/types/meeting-room.types";
import type { MeetingLoadingStage } from "@/types/meeting-room.types";
import { cn } from "@/lib/utils";

export interface MeetingLoadingProps {
  stage: MeetingLoadingStage | null;
  onCancel?: () => void;
  onRetry?: () => void;
  className?: string;
}

export function MeetingLoading({ stage, onCancel, onRetry, className }: MeetingLoadingProps) {
  const currentIndex = stage ? LOADING_STAGE_ORDER.indexOf(stage) : 0;
  const progress = stage ? ((currentIndex + 1) / LOADING_STAGE_ORDER.length) * 100 : 10;
  const label = stage ? LOADING_STAGE_LABELS[stage] : "Preparing…";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("glass-card mx-auto w-full max-w-md p-8 text-center", className)}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-primary" aria-hidden />
      <h2 className="text-lg font-semibold">{label}</h2>
      <p className="mt-1 text-sm text-muted-foreground">Setting up your meeting room</p>
      <Progress value={progress} className="mt-6 h-2" aria-label="Join progress" />
      <ul className="mt-6 space-y-2 text-left text-sm">
        {LOADING_STAGE_ORDER.map((s, i) => (
          <li
            key={s}
            className={cn(
              "flex items-center gap-2",
              i <= currentIndex ? "text-foreground" : "text-muted-foreground/60",
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                i < currentIndex ? "bg-success" : i === currentIndex ? "bg-primary animate-pulse" : "bg-muted",
              )}
            />
            {LOADING_STAGE_LABELS[s]}
          </li>
        ))}
      </ul>
      <div className="mt-8 flex justify-center gap-3">
        {onRetry && (
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
        )}
        {onCancel && (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            <X className="mr-2 h-4 w-4" />
            Cancel
          </Button>
        )}
      </div>
    </motion.div>
  );
}
