import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface PipStore {
  isActive: boolean;
  isSupported: boolean;
  error: string | null;
  setActive: (active: boolean) => void;
  setSupported: (supported: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const usePipStore = create<PipStore>()(
  devtools(
    (set) => ({
      isActive: false,
      isSupported: false,
      error: null,
      setActive: (isActive) => set({ isActive }, false, "pip/setActive"),
      setSupported: (isSupported) => set({ isSupported }, false, "pip/setSupported"),
      setError: (error) => set({ error }, false, "pip/setError"),
      reset: () => set({ isActive: false, isSupported: false, error: null }, false, "pip/reset"),
    }),
    { name: "PipStore" },
  ),
);
