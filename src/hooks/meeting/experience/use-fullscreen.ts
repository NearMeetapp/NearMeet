"use client";

import { useCallback, useEffect } from "react";

import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import { isFullscreenSupported } from "@/utils/experience/browser-support";

export function useFullscreen() {
  const fullscreen = useMeetingRoomStore((s) => s.fullscreen);
  const setFullscreen = useMeetingRoomStore((s) => s.setFullscreen);

  useEffect(() => {
    const onChange = () => {
      setFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, [setFullscreen]);

  const enter = useCallback(async () => {
    if (!isFullscreenSupported()) return;
    await document.documentElement.requestFullscreen();
    setFullscreen(true);
  }, [setFullscreen]);

  const exit = useCallback(async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    }
    setFullscreen(false);
  }, [setFullscreen]);

  const toggle = useCallback(() => {
    if (fullscreen) void exit();
    else void enter();
  }, [fullscreen, enter, exit]);

  return { fullscreen, enter, exit, toggle, isSupported: isFullscreenSupported() };
}
