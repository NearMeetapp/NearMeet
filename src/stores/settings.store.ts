import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

import type { AppearanceTheme, SettingsTab, VideoQualityPreset } from "@/types/experience.types";

interface SettingsStore {
  isOpen: boolean;
  activeTab: SettingsTab;
  mirrorVideo: boolean;
  hdVideo: boolean;
  videoQuality: VideoQualityPreset;
  autoVideoQuality: boolean;
  frameRate: 15 | 24 | 30;
  noiseSuppression: boolean;
  echoCancellation: boolean;
  autoGainControl: boolean;
  micSensitivity: number;
  inputVolume: number;
  outputVolume: number;
  appearance: AppearanceTheme;
  reduceMotion: boolean;
  highContrast: boolean;
  captionsEnabled: boolean;
  captionLanguage: string;
  meetingNotifications: boolean;
  recordingNotifications: boolean;
  setOpen: (open: boolean) => void;
  setActiveTab: (tab: SettingsTab) => void;
  patch: (prefs: Partial<Omit<SettingsStore, "isOpen" | "setOpen" | "setActiveTab" | "patch" | "reset">>) => void;
  reset: () => void;
}

const persistedDefaults = {
  mirrorVideo: true,
  hdVideo: true,
  videoQuality: "auto" as VideoQualityPreset,
  autoVideoQuality: true,
  frameRate: 30 as 15 | 24 | 30,
  noiseSuppression: true,
  echoCancellation: true,
  autoGainControl: true,
  micSensitivity: 50,
  inputVolume: 100,
  outputVolume: 100,
  appearance: "system" as AppearanceTheme,
  reduceMotion: false,
  highContrast: false,
  captionsEnabled: false,
  captionLanguage: "en",
  meetingNotifications: true,
  recordingNotifications: true,
};

const initialState = {
  isOpen: false,
  activeTab: "general" as SettingsTab,
  ...persistedDefaults,
};

export const useSettingsStore = create<SettingsStore>()(
  devtools(
    persist(
      (set) => ({
        ...initialState,
        setOpen: (isOpen) => set({ isOpen }, false, "settings/setOpen"),
        setActiveTab: (activeTab) => set({ activeTab, isOpen: true }, false, "settings/setActiveTab"),
        patch: (prefs) => set(prefs, false, "settings/patch"),
        reset: () => set({ ...initialState }, false, "settings/reset"),
      }),
      {
        name: "nearmeet-settings-prefs",
        partialize: (s) => ({
          mirrorVideo: s.mirrorVideo,
          hdVideo: s.hdVideo,
          videoQuality: s.videoQuality,
          autoVideoQuality: s.autoVideoQuality,
          frameRate: s.frameRate,
          noiseSuppression: s.noiseSuppression,
          echoCancellation: s.echoCancellation,
          autoGainControl: s.autoGainControl,
          micSensitivity: s.micSensitivity,
          inputVolume: s.inputVolume,
          outputVolume: s.outputVolume,
          appearance: s.appearance,
          reduceMotion: s.reduceMotion,
          highContrast: s.highContrast,
          captionsEnabled: s.captionsEnabled,
          captionLanguage: s.captionLanguage,
          meetingNotifications: s.meetingNotifications,
          recordingNotifications: s.recordingNotifications,
        }),
      },
    ),
    { name: "SettingsStore" },
  ),
);
