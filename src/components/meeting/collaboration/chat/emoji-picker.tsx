"use client";

import { memo } from "react";
import type { ReactionEmoji } from "@/types/collaboration.types";
import { cn } from "@/lib/utils";

export interface EmojiPickerProps {
  emojis: ReactionEmoji[];
  onSelect: (emoji: ReactionEmoji) => void;
  className?: string;
}

export const EmojiPicker = memo(function EmojiPicker({ emojis, onSelect, className }: EmojiPickerProps) {
  return (
    <div className={cn("flex flex-wrap gap-1 rounded-lg bg-muted p-2", className)} role="listbox" aria-label="Emoji picker">
      {emojis.map((emoji) => (
        <button
          key={emoji}
          type="button"
          className="rounded-md p-1.5 text-lg hover:bg-background"
          onClick={() => onSelect(emoji)}
          aria-label={`React with ${emoji}`}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
});
