"use client";

import { useEffect, useRef } from "react";

import { useCamera } from "@/hooks/meeting/media/use-camera";
import { useMicrophone } from "@/hooks/meeting/media/use-microphone";
import { useScreenShare } from "@/hooks/meeting/media/use-screen-share";
import { useRaiseHand } from "@/hooks/meeting/collaboration/use-raise-hand";
import { useRecording } from "@/hooks/meeting/experience/use-recording";
import { useMeetingSettings } from "@/hooks/meeting/experience/use-meeting-settings";
import { useFullscreen } from "@/hooks/meeting/experience/use-fullscreen";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import { useShortcutStore } from "@/stores/shortcut.store";
import { useSettingsStore } from "@/stores/settings.store";

export function useKeyboardShortcuts() {
  const enabled = useShortcutStore((s) => s.enabled);
  const setHelpOpen = useShortcutStore((s) => s.setHelpOpen);
  const helpOpen = useShortcutStore((s) => s.helpOpen);
  const setSidebarTab = useMeetingRoomStore((s) => s.setSidebarTab);
  const closeSettings = useSettingsStore((s) => s.setOpen);
  const settingsOpen = useSettingsStore((s) => s.isOpen);

  const { toggle: toggleMic } = useMicrophone();
  const { toggle: toggleCamera } = useCamera();
  const { toggle: toggleShare } = useScreenShare();
  const { toggle: toggleHand } = useRaiseHand();
  const { toggleRecording, canRecord } = useRecording();
  const { openSettings } = useMeetingSettings();
  const { toggle: toggleFullscreen } = useFullscreen();

  const handlersRef = useRef({
    toggleMic,
    toggleCamera,
    toggleShare,
    toggleHand,
    toggleRecording,
    toggleFullscreen,
    setSidebarTab,
    openSettings,
    closeSettings,
    setHelpOpen,
    canRecord,
    settingsOpen,
    helpOpen,
  });

  handlersRef.current = {
    toggleMic,
    toggleCamera,
    toggleShare,
    toggleHand,
    toggleRecording,
    toggleFullscreen,
    setSidebarTab,
    openSettings,
    closeSettings,
    setHelpOpen,
    canRecord,
    settingsOpen,
    helpOpen,
  };

  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) {
        if (e.key === "Escape") {
          handlersRef.current.closeSettings(false);
          handlersRef.current.setHelpOpen(false);
        }
        return;
      }

      const h = handlersRef.current;

      if (e.key === "Escape") {
        if (h.settingsOpen) h.closeSettings(false);
        if (h.helpOpen) h.setHelpOpen(false);
        return;
      }

      if (e.key === "?" && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        h.setHelpOpen(true);
        return;
      }

      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "r") {
        e.preventDefault();
        if (h.canRecord) h.toggleRecording();
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;

      switch (e.key.toLowerCase()) {
        case "m":
          e.preventDefault();
          h.toggleMic();
          break;
        case "v":
          e.preventDefault();
          h.toggleCamera();
          break;
        case "s":
          e.preventDefault();
          h.toggleShare();
          break;
        case "c":
          e.preventDefault();
          h.setSidebarTab("chat");
          break;
        case "p":
          e.preventDefault();
          h.setSidebarTab("participants");
          break;
        case "r":
          e.preventDefault();
          h.toggleHand();
          break;
        case "f":
          e.preventDefault();
          h.toggleFullscreen();
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled]);

  return { helpOpen, setHelpOpen };
}
