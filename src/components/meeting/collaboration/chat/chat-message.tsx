"use client";

import { memo, useEffect, useRef } from "react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { Copy, MoreHorizontal } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types/collaboration.types";

export interface ChatBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
  onCopy?: (body: string) => void;
}

export const ChatBubble = memo(function ChatBubble({ message, isOwn, onCopy }: ChatBubbleProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex gap-2", isOwn && "flex-row-reverse")}
    >
      <ChatAvatar name={message.senderName} wallet={message.senderWallet} />
      <div className={cn("max-w-[80%] space-y-1", isOwn && "items-end text-right")}>
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
          {!isOwn && <span className="font-medium text-foreground">{message.senderName}</span>}
          <time dateTime={message.sentAt}>{format(new Date(message.sentAt), "HH:mm")}</time>
        </div>
        <div
          className={cn(
            "rounded-2xl px-3 py-2 text-sm",
            isOwn ? "bg-primary text-primary-foreground" : "bg-muted",
          )}
        >
          {message.body}
        </div>
        <MessageStatus status={message.status} />
      </div>
      {onCopy && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="ghost" size="icon" className="h-6 w-6 shrink-0">
              <MoreHorizontal className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align={isOwn ? "end" : "start"}>
            <DropdownMenuItem onClick={() => onCopy(message.body)}>
              <Copy className="mr-2 h-3 w-3" /> Copy message
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </motion.div>
  );
});

export const ChatMessageItem = ChatBubble;

export function ChatAvatar({ name, wallet }: { name: string; wallet?: string }) {
  const initials = name.slice(0, 2).toUpperCase();
  return (
    <Avatar className="h-8 w-8 shrink-0">
      <AvatarFallback className="text-xs">{wallet ? wallet.slice(0, 2).toUpperCase() : initials}</AvatarFallback>
    </Avatar>
  );
}

export function MessageStatus({ status }: { status: ChatMessage["status"] }) {
  const label =
    status === "sending"
      ? "Sending"
      : status === "sent"
        ? "Sent"
        : status === "delivered"
          ? "Delivered"
          : "Failed";
  return (
    <span className="text-[10px] text-muted-foreground" aria-label={`Message ${label}`}>
      {label}
    </span>
  );
}

export function DateSeparator({ date }: { date: string }) {
  return (
    <div className="flex items-center gap-2 py-2">
      <div className="h-px flex-1 bg-border" />
      <span className="text-[10px] text-muted-foreground">{format(new Date(date), "MMM d, yyyy")}</span>
      <div className="h-px flex-1 bg-border" />
    </div>
  );
}

export function UnreadDivider() {
  return (
    <div className="flex items-center gap-2 py-2" role="separator" aria-label="Unread messages">
      <div className="h-px flex-1 bg-primary/50" />
      <span className="text-[10px] font-medium text-primary">New messages</span>
      <div className="h-px flex-1 bg-primary/50" />
    </div>
  );
}

export function EmptyChat() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center text-muted-foreground">
      <p className="text-sm font-medium">No messages yet</p>
      <p className="text-xs">Say hello to everyone in the meeting</p>
    </div>
  );
}

export interface ChatBodyProps {
  messages: ChatMessage[];
  localIdentity?: string;
  unreadCount: number;
  onCopy?: (body: string) => void;
  onScrollBottom?: () => void;
}

export const ChatBody = memo(function ChatBody({
  messages,
  localIdentity,
  unreadCount,
  onCopy,
  onScrollBottom,
}: ChatBodyProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
    onScrollBottom?.();
  }, [messages.length, onScrollBottom]);

  if (messages.length === 0) return <EmptyChat />;

  let lastDate = "";
  return (
    <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-3">
      {unreadCount > 0 && <UnreadDivider />}
      {messages.map((msg) => {
        const dateKey = format(new Date(msg.sentAt), "yyyy-MM-dd");
        const showDate = dateKey !== lastDate;
        lastDate = dateKey;
        return (
          <div key={msg.id}>
            {showDate && <DateSeparator date={msg.sentAt} />}
            <ChatBubble
              message={msg}
              isOwn={msg.senderIdentity === localIdentity}
              onCopy={onCopy}
            />
          </div>
        );
      })}
      <div ref={endRef} />
    </div>
  );
});
