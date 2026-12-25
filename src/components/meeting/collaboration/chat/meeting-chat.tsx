"use client";

import { memo } from "react";
import { useLocalParticipant } from "@livekit/components-react";

import { Switch } from "@/components/ui/switch";
import { useChat, useChatMessages, useTypingIndicator } from "@/hooks/meeting/collaboration";
import { useChatStore } from "@/stores/chat.store";
import { useMeetingStore } from "@/stores/meeting.store";
import { useModerationStore } from "@/stores/moderation.store";
import { ChatBody } from "./chat-message";
import { ChatInput } from "./chat-input";
import { TypingIndicator } from "../shared/presence-indicator";

export const MeetingChat = memo(function MeetingChat() {
  const { messages } = useChatMessages();
  const { sendMessage, copyMessage, markAsRead, unreadCount, onInputChange } = useChat();
  const { typingUsers } = useTypingIndicator();
  const { localParticipant } = useLocalParticipant();
  const setIsAtBottom = useChatStore((s) => s.setIsAtBottom);
  const isHost = useMeetingStore((s) => s.isHost);
  const chatEnabled = useModerationStore((s) => s.chatEnabled);
  const setChatEnabled = useModerationStore((s) => s.setChatEnabled);

  return (
    <div className="flex h-full min-h-0 flex-col text-[#e8eaed]">
      {isHost && (
        <label className="mx-3 mt-1 flex items-center justify-between rounded-xl bg-[#3c4043] px-3 py-2.5 text-sm">
          Let participants send messages
          <Switch
            checked={chatEnabled}
            onCheckedChange={setChatEnabled}
            aria-label="Let participants send messages"
            className="data-[state=checked]:bg-[#8fbfa4] data-[state=unchecked]:bg-[#5f6368]"
          />
        </label>
      )}
      <p className="mx-3 mt-3 rounded-xl bg-[#3c4043] px-3 py-3 text-sm leading-relaxed text-[#bdc1c6]">
        {chatEnabled
          ? "Messages are not saved after the call ends."
          : "Messages are off for this call. The host can turn them back on."}
      </p>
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
      <ChatInput onSend={sendMessage} onTyping={onInputChange} disabled={!chatEnabled && !isHost} />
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
