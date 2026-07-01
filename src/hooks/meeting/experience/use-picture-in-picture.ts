"use client";

import { useCallback, useEffect } from "react";

import { usePipStore } from "@/stores/pip.store";
import { isPictureInPictureSupported } from "@/utils/experience/browser-support";
import { notify } from "@/lib/toast";

export function usePictureInPicture(videoRef?: React.RefObject<HTMLVideoElement | null>) {
  const isActive = usePipStore((s) => s.isActive);
  const isSupported = usePipStore((s) => s.isSupported);
  const setActive = usePipStore((s) => s.setActive);
  const setSupported = usePipStore((s) => s.setSupported);
  const setError = usePipStore((s) => s.setError);

  useEffect(() => {
    setSupported(isPictureInPictureSupported());
  }, [setSupported]);

  useEffect(() => {
    const onLeave = () => setActive(false);
    document.addEventListener("leavepictureinpicture", onLeave);
    return () => document.removeEventListener("leavepictureinpicture", onLeave);
  }, [setActive]);

  const enter = useCallback(async () => {
    const video = videoRef?.current ?? document.querySelector("video");
    if (!video || !isPictureInPictureSupported()) {
      setError("Picture-in-picture not supported");
      notify.warning("Picture-in-picture is not supported in this browser");
      return;
    }
    try {
      await (video as HTMLVideoElement).requestPictureInPicture();
      setActive(true);
      setError(null);
      notify.info("Entered picture-in-picture");
    } catch {
      setError("Failed to enter PiP");
      notify.error("Could not enter picture-in-picture");
    }
  }, [videoRef, setActive, setError]);

  const exit = useCallback(async () => {
    if (document.pictureInPictureElement) {
      await document.exitPictureInPicture();
    }
    setActive(false);
  }, [setActive]);

  const toggle = useCallback(() => {
    if (isActive) void exit();
    else void enter();
  }, [isActive, enter, exit]);

  return { isActive, isSupported, enter, exit, toggle };
}
