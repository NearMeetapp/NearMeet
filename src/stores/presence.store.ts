import { create } from "zustand";
import { devtools } from "zustand/middleware";

import type { ParticipantPresence, PresenceStatus } from "@/types/collaboration.types";

interface PresenceStore {
  presences: Record<string, ParticipantPresence>;
  setPresence: (identity: string, status: PresenceStatus) => void;
  removePresence: (identity: string) => void;
  reset: () => void;
}

export const usePresenceStore = create<PresenceStore>()(
  devtools(
    (set) => ({
      presences: {},
      setPresence: (identity, status) =>
        set(
          (state) => ({
            presences: {
              ...state.presences,
              [identity]: { identity, status, updatedAt: new Date().toISOString() },
            },
          }),
          false,
          "presence/setPresence",
        ),
      removePresence: (identity) =>
        set(
          (state) => {
            const next = { ...state.presences };
            delete next[identity];
            return { presences: next };
          },
          false,
          "presence/removePresence",
        ),
      reset: () => set({ presences: {} }, false, "presence/reset"),
    }),
    { name: "PresenceStore" },
  ),
);
