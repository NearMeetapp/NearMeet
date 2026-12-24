"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocalParticipant } from "@livekit/components-react";

import { useMediaStore } from "@/stores/media.store";
import { useDeviceStore } from "@/stores/device.store";
import type { MediaErrorInfo } from "@/types/media.types";
import { setLocalMicrophone } from "./publish-local-media";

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
  const { localParticipant, isMicrophoneEnabled, lastMicrophoneError } = useLocalParticipant();
  const [pending, setPending] = useState(false);
  const enabled = isMicrophoneEnabled;

  const micState = useMediaStore((s) => s.micState);
  const micError = useMediaStore((s) => s.micError);
  const micLevel = useMediaStore((s) => s.micLevel);
  const setMicState = useMediaStore((s) => s.setMicState);
  const setMicLevel = useMediaStore((s) => s.setMicLevel);
  const setMicEnabled = useDeviceStore((s) => s.setMicrophoneEnabled);

  useEffect(() => {
    if (lastMicrophoneError) {
      useMediaStore.getState().setMicError(mapMicError(lastMicrophoneError));
    }
  }, [lastMicrophoneError]);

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
    const next = !localParticipant.isMicrophoneEnabled;
    useMediaStore.getState().setMicError(null);
    setPending(true);
    void setLocalMicrophone(
      localParticipant,
      next,
      useDeviceStore.getState().selectedMicrophoneId,
    )
      .catch((error: unknown) => {
        const mapped = mapMicError(error instanceof Error ? error : new Error("Microphone failed"));
        useMediaStore.getState().setMicError(mapped);
        useMediaStore.getState().setMicState("error");
      })
      .finally(() => setPending(false));
  }, [localParticipant]);

  return { enabled, pending, micState, micError, micLevel, toggle };
}
