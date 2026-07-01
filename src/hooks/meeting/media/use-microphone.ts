"use client";

import { useCallback, useEffect } from "react";
import { useLocalParticipant, useTrackToggle } from "@livekit/components-react";
import { Track } from "livekit-client";

import { useMediaStore } from "@/stores/media.store";
import { useDeviceStore } from "@/stores/device.store";
import type { MediaErrorInfo } from "@/types/media.types";

function mapMicError(error: Error): MediaErrorInfo {
  const name = error.name?.toLowerCase() ?? "";
  if (name.includes("notallowed") || name.includes("permission")) {
    return { code: "permission_denied", message: "Microphone permission denied", recoverable: true };
  }
  if (name.includes("notfound")) {
    return { code: "no_device", message: "No microphone found", recoverable: false };
  }
  return { code: "publish_failed", message: error.message, recoverable: true };
}

export function useMicrophone() {
  const { buttonProps, enabled, pending } = useTrackToggle({
    source: Track.Source.Microphone,
    captureOptions: {
      deviceId: useDeviceStore.getState().selectedMicrophoneId ?? undefined,
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
    onDeviceError: (error) => {
      useMediaStore.getState().setMicError(mapMicError(error));
      useMediaStore.getState().setMicState("error");
    },
  });

  const micState = useMediaStore((s) => s.micState);
  const micError = useMediaStore((s) => s.micError);
  const micLevel = useMediaStore((s) => s.micLevel);
  const setMicState = useMediaStore((s) => s.setMicState);
  const setMicLevel = useMediaStore((s) => s.setMicLevel);
  const setMicEnabled = useDeviceStore((s) => s.setMicrophoneEnabled);
  const { localParticipant } = useLocalParticipant();

  useEffect(() => {
    if (pending) setMicState("loading");
    else if (micError) setMicState("error");
    else setMicState(enabled ? "enabled" : "disabled");
    setMicEnabled(enabled);
  }, [enabled, pending, micError, setMicState, setMicEnabled]);

  useEffect(() => {
    if (!localParticipant || !enabled) {
      setMicLevel(0);
      return;
    }
    let raf = 0;
    const tick = () => {
      setMicLevel(localParticipant.audioLevel ?? 0);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [localParticipant, enabled, setMicLevel]);

  const toggle = useCallback(() => {
    useMediaStore.getState().setMicError(null);
    buttonProps.onClick?.({} as React.MouseEvent<HTMLButtonElement>);
  }, [buttonProps]);

  return { enabled, pending, micState, micError, micLevel, toggle };
}
