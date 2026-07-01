import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { UIStore } from "./types";

export const useUIStore = create<UIStore>()(
  devtools(
    (set) => ({
      sidebarCollapsed: false,
      chatOpen: false,
      participantsPanelOpen: false,
      settingsModalOpen: false,
      inviteModalOpen: false,
      reactionsPanelOpen: false,
      isFullscreen: false,
      activeModal: null,

      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed }), false, "ui/toggleSidebar"),

      setChatOpen: (chatOpen) => set({ chatOpen }, false, "ui/setChatOpen"),

      setParticipantsPanelOpen: (participantsPanelOpen) =>
        set({ participantsPanelOpen }, false, "ui/setParticipantsPanelOpen"),

      setSettingsModalOpen: (settingsModalOpen) =>
        set({ settingsModalOpen }, false, "ui/setSettingsModalOpen"),

      setInviteModalOpen: (inviteModalOpen) =>
        set({ inviteModalOpen }, false, "ui/setInviteModalOpen"),

      setReactionsPanelOpen: (reactionsPanelOpen) =>
        set({ reactionsPanelOpen }, false, "ui/setReactionsPanelOpen"),

      setFullscreen: (isFullscreen) => set({ isFullscreen }, false, "ui/setFullscreen"),

      setActiveModal: (activeModal) => set({ activeModal }, false, "ui/setActiveModal"),

      closeAllPanels: () =>
        set(
          {
            chatOpen: false,
            participantsPanelOpen: false,
            settingsModalOpen: false,
            inviteModalOpen: false,
            reactionsPanelOpen: false,
            activeModal: null,
          },
          false,
          "ui/closeAllPanels",
        ),
    }),
    { name: "UIStore" },
  ),
);
