import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

interface DeviceLists {
  cameras: MediaDeviceInfo[];
  microphones: MediaDeviceInfo[];
  speakers: MediaDeviceInfo[];
}

interface DeviceStore {
  selectedCameraId: string | null;
  selectedMicrophoneId: string | null;
  selectedSpeakerId: string | null;
  isCameraEnabled: boolean;
  isMicrophoneEnabled: boolean;
  devices: DeviceLists;
  isRefreshing: boolean;
  setSelectedCamera: (id: string | null) => void;
  setSelectedMicrophone: (id: string | null) => void;
  setSelectedSpeaker: (id: string | null) => void;
  setCameraEnabled: (enabled: boolean) => void;
  setMicrophoneEnabled: (enabled: boolean) => void;
  setDevices: (devices: DeviceLists) => void;
  setRefreshing: (refreshing: boolean) => void;
  reset: () => void;
}

const initialState = {
  selectedCameraId: null as string | null,
  selectedMicrophoneId: null as string | null,
  selectedSpeakerId: null as string | null,
  isCameraEnabled: false,
  isMicrophoneEnabled: false,
  devices: { cameras: [], microphones: [], speakers: [] } as DeviceLists,
  isRefreshing: false,
};

export const useDeviceStore = create<DeviceStore>()(
  devtools(
    persist(
      (set) => ({
        ...initialState,
        setSelectedCamera: (selectedCameraId) =>
          set({ selectedCameraId }, false, "device/setSelectedCamera"),
        setSelectedMicrophone: (selectedMicrophoneId) =>
          set({ selectedMicrophoneId }, false, "device/setSelectedMicrophone"),
        setSelectedSpeaker: (selectedSpeakerId) =>
          set({ selectedSpeakerId }, false, "device/setSelectedSpeaker"),
        setCameraEnabled: (isCameraEnabled) =>
          set({ isCameraEnabled }, false, "device/setCameraEnabled"),
        setMicrophoneEnabled: (isMicrophoneEnabled) =>
          set({ isMicrophoneEnabled }, false, "device/setMicrophoneEnabled"),
        setDevices: (devices) => set({ devices }, false, "device/setDevices"),
        setRefreshing: (isRefreshing) => set({ isRefreshing }, false, "device/setRefreshing"),
        reset: () => set(initialState, false, "device/reset"),
      }),
      {
        name: "nearmeet-device-prefs",
        partialize: (s) => ({
          selectedCameraId: s.selectedCameraId,
          selectedMicrophoneId: s.selectedMicrophoneId,
          selectedSpeakerId: s.selectedSpeakerId,
        }),
      },
    ),
    { name: "DeviceStore" },
  ),
);
