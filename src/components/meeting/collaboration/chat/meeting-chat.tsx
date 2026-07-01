"use client";

import { memo } from "react";
import { useLocalParticipant } from "@livekit/components-react";

import { useChat, useChatMessages, useTypingIndicator } from "@/hooks/meeting/collaboration";
import { useChatStore } from "@/stores/chat.store";
import { ChatBody } from "./chat-message";
import { ChatInput, ChatSearch } from "./chat-input";
import { TypingIndicator } from "../shared/presence-indicator";

export const MeetingChat = memo(function MeetingChat() {
  const { messages } = useChatMessages();
  const { sendMessage, copyMessage, markAsRead, setSearchQuery, unreadCount, onInputChange } =
    useChat();
  const { typingUsers } = useTypingIndicator();
  const { localParticipant } = useLocalParticipant();
  const searchQuery = useChatStore((s) => s.searchQuery);
  const setIsAtBottom = useChatStore((s) => s.setIsAtBottom);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <ChatSearch value={searchQuery} onChange={setSearchQuery} className="mx-3 mt-2" />
      <ChatBody
        messages={messages}
        localIdentity={localParticipant?.identity}
        unreadCount={unreadCount}
        onCopy={copyMessage}
        onScrollBottom={() => {
          setIsAtBottom(true);
          markAsRead();
        }}
      />
      <TypingIndicator names={typingUsers.map((u) => u.name)} className="px-3 pb-1" />
      <ChatInput onSend={sendMessage} onTyping={onInputChange} />
    </div>
  );
});

export const ChatSidebar = MeetingChat;

export function ChatHeader({ title = "Chat" }: { title?: string }) {
  const unreadCount = useChatStore((s) => s.unreadCount);
  return (
    <div className="flex items-center justify-between px-3 py-2">
      <h3 className="text-sm font-medium">{title}</h3>
      {unreadCount > 0 && (
        <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] text-primary-foreground">
          {unreadCount}
        </span>
      )}
    </div>
  );
}
