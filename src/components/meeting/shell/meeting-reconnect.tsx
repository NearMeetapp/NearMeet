"use client";

import { motion, AnimatePresence } from "framer-motion";
import { RefreshCw, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import { cn } from "@/lib/utils";

export interface MeetingReconnectOverlayProps {
  onReconnect: () => void;
  onCancel: () => void;
  className?: string;
}

export function MeetingReconnectOverlay({
  onReconnect,
  onCancel,
  className,
}: MeetingReconnectOverlayProps) {
  const attempt = useMeetingRoomStore((s) => s.reconnectAttempt);
  const countdown = useMeetingRoomStore((s) => s.reconnectCountdown);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={cn(
          "fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm",
          className,
        )}
        role="alertdialog"
        aria-labelledby="reconnect-title"
        aria-describedby="reconnect-desc"
      >
        <motion.div
          initial={{ scale: 0.95, y: 8 }}
          animate={{ scale: 1, y: 0 }}
          className="glass-card max-w-sm p-6 text-center"
        >
          <RefreshCw className="mx-auto mb-3 h-8 w-8 animate-spin text-warning" aria-hidden />
          <h2 id="reconnect-title" className="text-lg font-semibold">
            Reconnecting…
          </h2>
          <p id="reconnect-desc" className="mt-2 text-sm text-muted-foreground">
            Attempt {attempt}
            {countdown !== null ? ` · retrying in ${countdown}s` : ""}
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Button size="sm" onClick={onReconnect}>
              Reconnect now
            </Button>
            <Button size="sm" variant="ghost" onClick={onCancel}>
              <X className="mr-1 h-4 w-4" />
              Leave
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export function MeetingOverlay({ children, className }: { children?: React.ReactNode; className?: string }) {
  if (!children) return null;
  return (
    <div className={cn("pointer-events-none absolute inset-0 z-20", className)} aria-hidden={!children}>
      {children}
    </div>
  );
}
