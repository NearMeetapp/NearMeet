"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { AlertCircle, ArrowLeft, RefreshCw, Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { MeetingRoomError } from "@/types/meeting-room.types";
import { cn } from "@/lib/utils";

export interface MeetingErrorProps {
  error: MeetingRoomError;
  onRetry?: () => void;
  className?: string;
}

export function MeetingError({ error, onRetry, className }: MeetingErrorProps) {
  const Icon = error.code === "WALLET_REQUIRED" ? Wallet : AlertCircle;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn("glass-card mx-auto w-full max-w-lg p-8 text-center", className)}
      role="alert"
    >
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
        <Icon className="h-7 w-7 text-destructive" aria-hidden />
      </div>
      <h2 className="text-xl font-semibold">{error.title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {onRetry && (
          <Button onClick={onRetry}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Try again
          </Button>
        )}
        {error.code === "WALLET_REQUIRED" && (
          <Button asChild variant="default">
            <Link href="/auth/loading">Connect wallet</Link>
          </Button>
        )}
        {error.code === "PASSWORD_REQUIRED" && (
          <Button asChild variant="outline">
            <Link href="/join-meeting">Join with password</Link>
          </Button>
        )}
        <Button asChild variant="ghost">
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to dashboard
          </Link>
        </Button>
      </div>
    </motion.div>
  );
}

export function MeetingEmpty({ message = "Waiting for participants…", className }: { message?: string; className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-glass-border/50 p-12 text-center",
        className,
      )}
    >
      <p className="text-muted-foreground">{message}</p>
      <p className="mt-2 text-sm text-muted-foreground/70">Video tiles arrive in Step 11B</p>
    </div>
  );
}
