import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { DevicesStore } from "./types";

const initialState = {
  selectedCameraId: null as string | null,
  selectedMicrophoneId: null as string | null,
  selectedSpeakerId: null as string | null,
  isCameraEnabled: true,
  isMicrophoneEnabled: true,
  isBackgroundBlurEnabled: false,
  availableDevices: {
    cameras: [] as MediaDeviceInfo[],
    microphones: [] as MediaDeviceInfo[],
    speakers: [] as MediaDeviceInfo[],
  },
};

export const useDevicesStore = create<DevicesStore>()(
  devtools(
    (set) => ({
      ...initialState,

      setSelectedCamera: (selectedCameraId) =>
        set({ selectedCameraId }, false, "devices/setSelectedCamera"),

      setSelectedMicrophone: (selectedMicrophoneId) =>
        set({ selectedMicrophoneId }, false, "devices/setSelectedMicrophone"),

      setSelectedSpeaker: (selectedSpeakerId) =>
        set({ selectedSpeakerId }, false, "devices/setSelectedSpeaker"),

      setCameraEnabled: (isCameraEnabled) =>
        set({ isCameraEnabled }, false, "devices/setCameraEnabled"),

      setMicrophoneEnabled: (isMicrophoneEnabled) =>
        set({ isMicrophoneEnabled }, false, "devices/setMicrophoneEnabled"),

      setBackgroundBlur: (isBackgroundBlurEnabled) =>
        set({ isBackgroundBlurEnabled }, false, "devices/setBackgroundBlur"),

      setAvailableDevices: (availableDevices) =>
        set({ availableDevices }, false, "devices/setAvailableDevices"),

      reset: () => set(initialState, false, "devices/reset"),
    }),
    { name: "DevicesStore" },
  ),
);
