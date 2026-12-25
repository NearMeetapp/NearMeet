"use client";

import { memo, useState, useCallback } from "react";
import { Send, Smile } from "lucide-react";
import dynamic from "next/dynamic";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { REACTION_EMOJIS } from "@/stores/reaction.store";
import type { ReactionEmoji } from "@/types/collaboration.types";

const EmojiPicker = dynamic(
  () => import("./emoji-picker").then((m) => ({ default: m.EmojiPicker })),
  { ssr: false, loading: () => null },
);

export interface ChatInputProps {
  onSend: (message: string) => void;
  onTyping?: () => void;
  onReaction?: (emoji: ReactionEmoji) => void;
  disabled?: boolean;
  className?: string;
}

export const ChatInput = memo(function ChatInput({
  onSend,
  onTyping,
  onReaction,
  disabled,
  className,
}: ChatInputProps) {
  const [value, setValue] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);

  const submit = useCallback(() => {
    if (!value.trim()) return;
    onSend(value);
    setValue("");
  }, [value, onSend]);

  return (
    <div className={cn("p-3", className)}>
      {showEmoji && onReaction && (
        <EmojiPicker
          emojis={REACTION_EMOJIS}
          onSelect={(e) => {
            onReaction(e);
            setShowEmoji(false);
          }}
          className="mb-2"
        />
      )}
      <form
        className="flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="shrink-0"
          onClick={() => setShowEmoji((s) => !s)}
          aria-label="Insert emoji"
        >
          <Smile className="h-4 w-4" />
        </Button>
        <Input
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            onTyping?.();
          }}
          placeholder="Send a message"
          disabled={disabled}
          aria-label="Chat message"
          className="h-11 flex-1 rounded-full border-white/10 bg-[#3c4043] text-[#e8eaed] placeholder:text-[#9aa0a6]"
        />
        <Button
          type="submit"
          size="icon"
          disabled={disabled || !value.trim()}
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
});

export interface ChatSearchProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export const ChatSearch = memo(function ChatSearch({
  value,
  onChange,
  className,
}: ChatSearchProps) {
  return (
    <Input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Search messages…"
      className={cn("h-8 text-xs", className)}
      aria-label="Search chat messages"
    />
  );
});
