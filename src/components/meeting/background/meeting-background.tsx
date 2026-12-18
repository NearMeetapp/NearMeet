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
      <div className="meeting-stage-bg absolute inset-0" />
      <motion.div
        className="absolute -left-1/4 top-0 h-[55vh] w-[55vw] rounded-full bg-[hsl(158_100%_46%/0.07)] blur-3xl"
        animate={{ x: [0, 32, 0], y: [0, 16, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -right-1/4 bottom-0 h-[45vh] w-[45vw] rounded-full bg-[hsl(158_100%_46%/0.05)] blur-3xl"
        animate={{ x: [0, -24, 0], y: [0, -18, 0] }}
        transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
});

export const MeetingWallpaper = memo(function MeetingWallpaper() {
  return <div className="absolute inset-0 bg-[#0a0a0a]/90" />;
});
