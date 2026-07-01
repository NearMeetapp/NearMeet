import { create } from "zustand";
import { devtools } from "zustand/middleware";

import type { FloatingReaction, RaisedHandEntry, ReactionEmoji } from "@/types/collaboration.types";

interface ReactionStore {
  floatingReactions: FloatingReaction[];
  raisedHands: RaisedHandEntry[];
  addReaction: (reaction: FloatingReaction) => void;
  removeReaction: (id: string) => void;
  setRaisedHands: (hands: RaisedHandEntry[]) => void;
  addRaisedHand: (entry: RaisedHandEntry) => void;
  removeRaisedHand: (identity: string) => void;
  reset: () => void;
}

const initialState = {
  floatingReactions: [] as FloatingReaction[],
  raisedHands: [] as RaisedHandEntry[],
};

export const useReactionStore = create<ReactionStore>()(
  devtools(
    (set) => ({
      ...initialState,
      addReaction: (reaction) =>
        set(
          (state) => ({
            floatingReactions: [...state.floatingReactions, reaction].slice(-20),
          }),
          false,
          "reaction/addReaction",
        ),
      removeReaction: (id) =>
        set(
          (state) => ({
            floatingReactions: state.floatingReactions.filter((r) => r.id !== id),
          }),
          false,
          "reaction/removeReaction",
        ),
      setRaisedHands: (raisedHands) => set({ raisedHands }, false, "reaction/setRaisedHands"),
      addRaisedHand: (entry) =>
        set(
          (state) => ({
            raisedHands: [...state.raisedHands.filter((h) => h.identity !== entry.identity), entry].sort(
              (a, b) => new Date(a.raisedAt).getTime() - new Date(b.raisedAt).getTime(),
            ),
          }),
          false,
          "reaction/addRaisedHand",
        ),
      removeRaisedHand: (identity) =>
        set(
          (state) => ({
            raisedHands: state.raisedHands.filter((h) => h.identity !== identity),
          }),
          false,
          "reaction/removeRaisedHand",
        ),
      reset: () => set(initialState, false, "reaction/reset"),
    }),
    { name: "ReactionStore" },
  ),
);

export const REACTION_EMOJIS: ReactionEmoji[] = ["👍", "❤️", "👏", "😂", "🎉", "🔥", "👋", "🙌"];
