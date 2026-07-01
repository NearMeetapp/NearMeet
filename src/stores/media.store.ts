import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

import type { MediaErrorInfo, MediaTrackState } from "@/types/media.types";

interface MediaStore {
  cameraState: MediaTrackState;
  micState: MediaTrackState;
  mirrorLocal: boolean;
  hdVideo: boolean;
  cameraError: MediaErrorInfo | null;
  micError: MediaErrorInfo | null;
  micLevel: number;
  setCameraState: (state: MediaTrackState) => void;
  setMicState: (state: MediaTrackState) => void;
  setMirrorLocal: (mirror: boolean) => void;
  setHdVideo: (hd: boolean) => void;
  setCameraError: (error: MediaErrorInfo | null) => void;
  setMicError: (error: MediaErrorInfo | null) => void;
  setMicLevel: (level: number) => void;
  reset: () => void;
}

const initialState = {
  cameraState: "disabled" as MediaTrackState,
  micState: "disabled" as MediaTrackState,
  mirrorLocal: true,
  hdVideo: true,
  cameraError: null as MediaErrorInfo | null,
  micError: null as MediaErrorInfo | null,
  micLevel: 0,
};

export const useMediaStore = create<MediaStore>()(
  devtools(
    persist(
      (set) => ({
        ...initialState,
        setCameraState: (cameraState) => set({ cameraState }, false, "media/setCameraState"),
        setMicState: (micState) => set({ micState }, false, "media/setMicState"),
        setMirrorLocal: (mirrorLocal) => set({ mirrorLocal }, false, "media/setMirrorLocal"),
        setHdVideo: (hdVideo) => set({ hdVideo }, false, "media/setHdVideo"),
        setCameraError: (cameraError) => set({ cameraError }, false, "media/setCameraError"),
        setMicError: (micError) => set({ micError }, false, "media/setMicError"),
        setMicLevel: (micLevel) => set({ micLevel }, false, "media/setMicLevel"),
        reset: () => set(initialState, false, "media/reset"),
      }),
      {
        name: "nearmeet-media-prefs",
        partialize: (s) => ({ mirrorLocal: s.mirrorLocal, hdVideo: s.hdVideo }),
      },
    ),
    { name: "MediaStore" },
  ),
);
