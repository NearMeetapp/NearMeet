import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

import type { GridLayoutConfig, LayoutViewMode } from "@/types/media.types";

interface ParticipantGridStore {
  layoutMode: LayoutViewMode;
  autoLayout: boolean;
  pinnedParticipantId: string | null;
  focusedParticipantId: string | null;
  activeSpeakerId: string | null;
  lastSpeakerId: string | null;
  speakerHistory: string[];
  gridConfig: GridLayoutConfig | null;
  fullscreenParticipantId: string | null;
  currentPage: number;
  searchQuery: string;
  sortBy: "name" | "role" | "joined";
  setLayoutMode: (mode: LayoutViewMode) => void;
  setAutoLayout: (auto: boolean) => void;
  pinParticipant: (id: string | null) => void;
  focusParticipant: (id: string | null) => void;
  setActiveSpeaker: (id: string | null) => void;
  pushSpeakerHistory: (id: string) => void;
  setGridConfig: (config: GridLayoutConfig | null) => void;
  setFullscreenParticipant: (id: string | null) => void;
  setCurrentPage: (page: number) => void;
  setSearchQuery: (query: string) => void;
  setSortBy: (sort: "name" | "role" | "joined") => void;
  reset: () => void;
}

const initialState = {
  layoutMode: "gallery" as LayoutViewMode,
  autoLayout: true,
  pinnedParticipantId: null as string | null,
  focusedParticipantId: null as string | null,
  activeSpeakerId: null as string | null,
  lastSpeakerId: null as string | null,
  speakerHistory: [] as string[],
  gridConfig: null as GridLayoutConfig | null,
  fullscreenParticipantId: null as string | null,
  currentPage: 0,
  searchQuery: "",
  sortBy: "name" as "name" | "role" | "joined",
};

export const useParticipantGridStore = create<ParticipantGridStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,
        setLayoutMode: (layoutMode) => set({ layoutMode }, false, "grid/setLayoutMode"),
        setAutoLayout: (autoLayout) => set({ autoLayout }, false, "grid/setAutoLayout"),
        pinParticipant: (pinnedParticipantId) =>
          set({ pinnedParticipantId }, false, "grid/pinParticipant"),
        focusParticipant: (focusedParticipantId) =>
          set({ focusedParticipantId }, false, "grid/focusParticipant"),
        setActiveSpeaker: (activeSpeakerId) => {
          const prev = get().activeSpeakerId;
          set(
            {
              activeSpeakerId,
              lastSpeakerId: prev,
            },
            false,
            "grid/setActiveSpeaker",
          );
          if (activeSpeakerId) get().pushSpeakerHistory(activeSpeakerId);
        },
        pushSpeakerHistory: (id) =>
          set(
            (state) => ({
              speakerHistory: [id, ...state.speakerHistory.filter((x) => x !== id)].slice(0, 8),
            }),
            false,
            "grid/pushSpeakerHistory",
          ),
        setGridConfig: (gridConfig) => set({ gridConfig }, false, "grid/setGridConfig"),
        setFullscreenParticipant: (fullscreenParticipantId) =>
          set({ fullscreenParticipantId }, false, "grid/setFullscreenParticipant"),
        setCurrentPage: (currentPage) => set({ currentPage }, false, "grid/setCurrentPage"),
        setSearchQuery: (searchQuery) => set({ searchQuery }, false, "grid/setSearchQuery"),
        setSortBy: (sortBy) => set({ sortBy }, false, "grid/setSortBy"),
        reset: () => set({ ...initialState, speakerHistory: [] }, false, "grid/reset"),
      }),
      {
        name: "nearmeet-layout-prefs",
        partialize: (s) => ({ layoutMode: s.layoutMode, autoLayout: s.autoLayout }),
      },
    ),
    { name: "ParticipantGridStore" },
  ),
);
