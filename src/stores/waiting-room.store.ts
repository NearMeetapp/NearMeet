import { create } from "zustand";
import { devtools } from "zustand/middleware";

import type { WaitingRoomEntry } from "@/types/collaboration.types";

interface WaitingRoomStore {
  queue: WaitingRoomEntry[];
  searchQuery: string;
  setQueue: (queue: WaitingRoomEntry[]) => void;
  addToQueue: (entry: WaitingRoomEntry) => void;
  removeFromQueue: (identity: string) => void;
  setSearchQuery: (query: string) => void;
  reset: () => void;
}

const initialState = {
  queue: [] as WaitingRoomEntry[],
  searchQuery: "",
};

export const useWaitingRoomStore = create<WaitingRoomStore>()(
  devtools(
    (set) => ({
      ...initialState,
      setQueue: (queue) => set({ queue }, false, "waitingRoom/setQueue"),
      addToQueue: (entry) =>
        set(
          (state) => ({
            queue: [...state.queue.filter((e) => e.identity !== entry.identity), entry].sort(
              (a, b) => new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime(),
            ),
          }),
          false,
          "waitingRoom/addToQueue",
        ),
      removeFromQueue: (identity) =>
        set(
          (state) => ({ queue: state.queue.filter((e) => e.identity !== identity) }),
          false,
          "waitingRoom/removeFromQueue",
        ),
      setSearchQuery: (searchQuery) => set({ searchQuery }, false, "waitingRoom/setSearchQuery"),
      reset: () => set(initialState, false, "waitingRoom/reset"),
    }),
    { name: "WaitingRoomStore" },
  ),
);
