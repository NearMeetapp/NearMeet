import { create } from "zustand";
import { devtools } from "zustand/middleware";

import type { MediaErrorInfo, ScreenShareType } from "@/types/media.types";

interface ScreenShareStore {
  isSharing: boolean;
  isLoading: boolean;
  shareType: ScreenShareType;
  presenterIdentity: string | null;
  error: MediaErrorInfo | null;
  setSharing: (sharing: boolean) => void;
  setLoading: (loading: boolean) => void;
  setShareType: (type: ScreenShareType) => void;
  setPresenter: (identity: string | null) => void;
  setError: (error: MediaErrorInfo | null) => void;
  reset: () => void;
}

const initialState = {
  isSharing: false,
  isLoading: false,
  shareType: null as ScreenShareType,
  presenterIdentity: null as string | null,
  error: null as MediaErrorInfo | null,
};

export const useScreenShareStore = create<ScreenShareStore>()(
  devtools(
    (set) => ({
      ...initialState,
      setSharing: (isSharing) => set({ isSharing }, false, "screenShare/setSharing"),
      setLoading: (isLoading) => set({ isLoading }, false, "screenShare/setLoading"),
      setShareType: (shareType) => set({ shareType }, false, "screenShare/setShareType"),
      setPresenter: (presenterIdentity) =>
        set({ presenterIdentity }, false, "screenShare/setPresenter"),
      setError: (error) => set({ error }, false, "screenShare/setError"),
      reset: () => set(initialState, false, "screenShare/reset"),
    }),
    { name: "ScreenShareStore" },
  ),
);
