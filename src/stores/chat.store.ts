import { create } from "zustand";
import { devtools } from "zustand/middleware";

import type { ChatMessage, TypingUser } from "@/types/collaboration.types";

interface ChatStore {
  messages: ChatMessage[];
  unreadCount: number;
  lastReadAt: string | null;
  typingUsers: TypingUser[];
  searchQuery: string;
  isAtBottom: boolean;
  addMessage: (message: ChatMessage) => void;
  updateMessage: (id: string, patch: Partial<ChatMessage>) => void;
  setTypingUsers: (users: TypingUser[]) => void;
  upsertTypingUser: (user: TypingUser) => void;
  removeTypingUser: (identity: string) => void;
  setUnreadCount: (count: number) => void;
  markAsRead: () => void;
  setSearchQuery: (query: string) => void;
  setIsAtBottom: (atBottom: boolean) => void;
  reset: () => void;
}

const MAX_MESSAGES = 500;

const initialState = {
  messages: [] as ChatMessage[],
  unreadCount: 0,
  lastReadAt: null as string | null,
  typingUsers: [] as TypingUser[],
  searchQuery: "",
  isAtBottom: true,
};

export const useChatStore = create<ChatStore>()(
  devtools(
    (set, get) => ({
      ...initialState,
      addMessage: (message) =>
        set(
          (state) => ({
            messages: [...state.messages, message].slice(-MAX_MESSAGES),
            unreadCount: state.isAtBottom ? state.unreadCount : state.unreadCount + 1,
          }),
          false,
          "chat/addMessage",
        ),
      updateMessage: (id, patch) =>
        set(
          (state) => ({
            messages: state.messages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
          }),
          false,
          "chat/updateMessage",
        ),
      setTypingUsers: (typingUsers) => set({ typingUsers }, false, "chat/setTypingUsers"),
      upsertTypingUser: (user) =>
        set(
          (state) => ({
            typingUsers: [
              user,
              ...state.typingUsers.filter((u) => u.identity !== user.identity),
            ].slice(0, 8),
          }),
          false,
          "chat/upsertTypingUser",
        ),
      removeTypingUser: (identity) =>
        set(
          (state) => ({
            typingUsers: state.typingUsers.filter((u) => u.identity !== identity),
          }),
          false,
          "chat/removeTypingUser",
        ),
      setUnreadCount: (unreadCount) => set({ unreadCount }, false, "chat/setUnreadCount"),
      markAsRead: () =>
        set(
          { unreadCount: 0, lastReadAt: new Date().toISOString() },
          false,
          "chat/markAsRead",
        ),
      setSearchQuery: (searchQuery) => set({ searchQuery }, false, "chat/setSearchQuery"),
      setIsAtBottom: (isAtBottom) => {
        set({ isAtBottom }, false, "chat/setIsAtBottom");
        if (isAtBottom && get().unreadCount > 0) get().markAsRead();
      },
      reset: () => set(initialState, false, "chat/reset"),
    }),
    { name: "ChatStore" },
  ),
);
