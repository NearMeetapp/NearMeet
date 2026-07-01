"use client";

import { memo } from "react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

export const MeetingBackground = memo(function MeetingBackground({
  className,
}: {
  className?: string;
}) {
  return (
    <div className={cn("pointer-events-none fixed inset-0 -z-10 overflow-hidden", className)} aria-hidden>
      <div className="glass-meeting-bg absolute inset-0" />
      <motion.div
        className="absolute -left-1/4 top-0 h-[60vh] w-[60vw] rounded-full bg-primary/10 blur-3xl"
        animate={{ x: [0, 40, 0], y: [0, 20, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -right-1/4 bottom-0 h-[50vh] w-[50vw] rounded-full bg-near-brand/10 blur-3xl"
        animate={{ x: [0, -30, 0], y: [0, -25, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
});

export const MeetingWallpaper = memo(function MeetingWallpaper() {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-background via-background/95 to-muted/30 backdrop-blur-sm" />
  );
});
