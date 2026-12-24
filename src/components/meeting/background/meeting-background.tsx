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
        className="absolute -left-1/4 top-[-8%] h-[60vh] w-[60vw] rounded-full bg-[hsl(158_70%_48%/0.18)] blur-[100px]"
        animate={{ x: [0, 40, 0], y: [0, 24, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -right-1/4 bottom-[-10%] h-[50vh] w-[50vw] rounded-full bg-[hsl(210_80%_52%/0.12)] blur-[110px]"
        animate={{ x: [0, -28, 0], y: [0, -20, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
});

export const MeetingWallpaper = memo(function MeetingWallpaper() {
  return <div className="absolute inset-0 bg-[#070908]/35 backdrop-blur-[2px]" />;
});
