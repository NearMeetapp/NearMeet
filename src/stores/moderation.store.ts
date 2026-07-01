import { create } from "zustand";
import { devtools } from "zustand/middleware";

import type { ModerationActionType, ModerationAuditEntry } from "@/types/collaboration.types";

interface ModerationStore {
  isLocked: boolean;
  waitingRoomEnabled: boolean;
  auditLog: ModerationAuditEntry[];
  pendingAction: ModerationActionType | null;
  setLocked: (locked: boolean) => void;
  setWaitingRoomEnabled: (enabled: boolean) => void;
  setPendingAction: (action: ModerationActionType | null) => void;
  addAuditEntry: (entry: Omit<ModerationAuditEntry, "id">) => void;
  reset: () => void;
}

const initialState = {
  isLocked: false,
  waitingRoomEnabled: false,
  auditLog: [] as ModerationAuditEntry[],
  pendingAction: null as ModerationActionType | null,
};

export const useModerationStore = create<ModerationStore>()(
  devtools(
    (set) => ({
      ...initialState,
      setLocked: (isLocked) => set({ isLocked }, false, "moderation/setLocked"),
      setWaitingRoomEnabled: (waitingRoomEnabled) =>
        set({ waitingRoomEnabled }, false, "moderation/setWaitingRoomEnabled"),
      setPendingAction: (pendingAction) =>
        set({ pendingAction }, false, "moderation/setPendingAction"),
      addAuditEntry: (entry) =>
        set(
          (state) => ({
            auditLog: [{ ...entry, id: crypto.randomUUID() }, ...state.auditLog].slice(0, 100),
          }),
          false,
          "moderation/addAuditEntry",
        ),
      reset: () => set(initialState, false, "moderation/reset"),
    }),
    { name: "ModerationStore" },
  ),
);
