"use client";

import { memo } from "react";
import { AnimatePresence, motion } from "framer-motion";

import type { FloatingReaction } from "@/types/collaboration.types";
import { cn } from "@/lib/utils";

export interface ReactionBubbleProps {
  reaction: FloatingReaction;
}

export const ReactionBubble = memo(function ReactionBubble({ reaction }: ReactionBubbleProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.8 }}
      animate={{ opacity: 1, y: -40, scale: 1 }}
      exit={{ opacity: 0, scale: 0.5 }}
      transition={{ duration: 0.8 }}
      className="pointer-events-none flex flex-col items-center gap-0.5"
    >
      <span className="text-3xl" aria-hidden="true">
        {reaction.emoji}
      </span>
      <span className="rounded-full bg-black/50 px-2 py-0.5 text-[10px] text-white">
        {reaction.senderName}
      </span>
    </motion.div>
  );
});

export interface ReactionOverlayProps {
  reactions: FloatingReaction[];
  className?: string;
}

export const ReactionOverlay = memo(function ReactionOverlay({
  reactions,
  className,
}: ReactionOverlayProps) {
  return (
    <div
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      aria-live="polite"
      aria-label="Emoji reactions"
    >
      <AnimatePresence>
        {reactions.map((r, i) => (
          <div
            key={r.id}
            className="absolute bottom-24"
            style={{ left: `${10 + (i % 8) * 10}%` }}
          >
            <ReactionBubble reaction={r} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
});
