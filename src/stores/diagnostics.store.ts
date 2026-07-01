import { create } from "zustand";
import { devtools } from "zustand/middleware";

import type { DiagnosticsSnapshot, MeetingQualityIssue } from "@/types/experience.types";

interface DiagnosticsStore {
  snapshot: DiagnosticsSnapshot;
  qualityIssues: MeetingQualityIssue[];
  panelOpen: boolean;
  setSnapshot: (patch: Partial<DiagnosticsSnapshot>) => void;
  setQualityIssues: (issues: MeetingQualityIssue[]) => void;
  setPanelOpen: (open: boolean) => void;
  reset: () => void;
}

const emptySnapshot: DiagnosticsSnapshot = {
  latencyMs: null,
  packetLoss: null,
  uploadKbps: null,
  downloadKbps: null,
  jitterMs: null,
  reconnectCount: 0,
  iceState: null,
  region: null,
  serverUrl: null,
  fps: null,
  trackCount: 0,
  participantCount: 0,
  updatedAt: new Date().toISOString(),
};

export const useDiagnosticsStore = create<DiagnosticsStore>()(
  devtools(
    (set) => ({
      snapshot: emptySnapshot,
      qualityIssues: [],
      panelOpen: false,
      setSnapshot: (patch) =>
        set(
          (state) => ({
            snapshot: { ...state.snapshot, ...patch, updatedAt: new Date().toISOString() },
          }),
          false,
          "diagnostics/setSnapshot",
        ),
      setQualityIssues: (qualityIssues) => set({ qualityIssues }, false, "diagnostics/setQualityIssues"),
      setPanelOpen: (panelOpen) => set({ panelOpen }, false, "diagnostics/setPanelOpen"),
      reset: () => set({ snapshot: emptySnapshot, qualityIssues: [], panelOpen: false }, false, "diagnostics/reset"),
    }),
    { name: "DiagnosticsStore" },
  ),
);
