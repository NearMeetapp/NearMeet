"use client";

import { useCallback } from "react";

import { useSettingsStore } from "@/stores/settings.store";
import { useMediaStore } from "@/stores/media.store";
import type { SettingsTab } from "@/types/experience.types";

export function useMeetingSettings() {
  const isOpen = useSettingsStore((s) => s.isOpen);
  const activeTab = useSettingsStore((s) => s.activeTab);
  const setOpen = useSettingsStore((s) => s.setOpen);
  const setActiveTab = useSettingsStore((s) => s.setActiveTab);
  const patch = useSettingsStore((s) => s.patch);

  const openSettings = useCallback((tab: SettingsTab = "general") => {
    setActiveTab(tab);
    setOpen(true);
  }, [setActiveTab, setOpen]);

  const closeSettings = useCallback(() => setOpen(false), [setOpen]);

  const syncMirrorToMedia = useCallback((mirror: boolean) => {
    patch({ mirrorVideo: mirror });
    useMediaStore.getState().setMirrorLocal(mirror);
  }, [patch]);

  const syncHdToMedia = useCallback((hd: boolean) => {
    patch({ hdVideo: hd });
    useMediaStore.getState().setHdVideo(hd);
  }, [patch]);

  return {
    isOpen,
    activeTab,
    openSettings,
    closeSettings,
    setActiveTab,
    patch,
    syncMirrorToMedia,
    syncHdToMedia,
    prefs: useSettingsStore(),
  };
}
