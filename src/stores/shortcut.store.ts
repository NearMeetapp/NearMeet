import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface ShortcutStore {
  helpOpen: boolean;
  enabled: boolean;
  setHelpOpen: (open: boolean) => void;
  setEnabled: (enabled: boolean) => void;
  reset: () => void;
}

export const useShortcutStore = create<ShortcutStore>()(
  devtools(
    (set) => ({
      helpOpen: false,
      enabled: true,
      setHelpOpen: (helpOpen) => set({ helpOpen }, false, "shortcut/setHelpOpen"),
      setEnabled: (enabled) => set({ enabled }, false, "shortcut/setEnabled"),
      reset: () => set({ helpOpen: false, enabled: true }, false, "shortcut/reset"),
    }),
    { name: "ShortcutStore" },
  ),
);
