import { create } from "zustand";
import { devtools } from "zustand/middleware";

import type { RecordingUiStatus } from "@/types/experience.types";

interface RecordingStore {
  status: RecordingUiStatus;
  egressId: string | null;
  recordingId: string | null;
  startedAt: string | null;
  durationSecs: number;
  error: string | null;
  setStatus: (status: RecordingUiStatus) => void;
  setRecordingMeta: (meta: { egressId?: string | null; recordingId?: string | null; startedAt?: string | null }) => void;
  setError: (error: string | null) => void;
  tickDuration: () => void;
  reset: () => void;
}

const initialState = {
  status: "idle" as RecordingUiStatus,
  egressId: null as string | null,
  recordingId: null as string | null,
  startedAt: null as string | null,
  durationSecs: 0,
  error: null as string | null,
};

export const useRecordingStore = create<RecordingStore>()(
  devtools(
    (set, get) => ({
      ...initialState,
      setStatus: (status) => set({ status }, false, "recording/setStatus"),
      setRecordingMeta: (meta) => set(meta, false, "recording/setRecordingMeta"),
      setError: (error) => set({ error }, false, "recording/setError"),
      tickDuration: () => {
        const startedAt = get().startedAt;
        if (!startedAt) return;
        set({
          durationSecs: Math.max(0, Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000)),
        });
      },
      reset: () => set(initialState, false, "recording/reset"),
    }),
    { name: "RecordingStore" },
  ),
);
