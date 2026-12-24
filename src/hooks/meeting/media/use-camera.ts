"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocalParticipant } from "@livekit/components-react";

import { useMediaStore } from "@/stores/media.store";
import { useDeviceStore } from "@/stores/device.store";
import type { MediaErrorInfo } from "@/types/media.types";
import { setLocalCamera } from "./publish-local-media";

function mapDeviceError(error: Error): MediaErrorInfo {
  const name = error.name?.toLowerCase() ?? "";
  if (name.includes("notallowed") || name.includes("permission")) {
    return { code: "permission_denied", message: "Camera permission denied", recoverable: true };
  }
  if (name.includes("notfound")) {
    return { code: "no_device", message: "No camera found", recoverable: false };
  }
  return { code: "publish_failed", message: error.message, recoverable: true };
}

export function useCamera() {
  const { localParticipant, isCameraEnabled, lastCameraError } = useLocalParticipant();
  const [pending, setPending] = useState(false);
  const enabled = isCameraEnabled;

  const cameraState = useMediaStore((s) => s.cameraState);
  const mirrorLocal = useMediaStore((s) => s.mirrorLocal);
  const cameraError = useMediaStore((s) => s.cameraError);
  const setCameraState = useMediaStore((s) => s.setCameraState);
  const setCameraEnabled = useDeviceStore((s) => s.setCameraEnabled);

  useEffect(() => {
    if (lastCameraError) {
      useMediaStore.getState().setCameraError(mapDeviceError(lastCameraError));
    }
  }, [lastCameraError]);

  useEffect(() => {
    if (pending) setCameraState("loading");
    else if (cameraError) setCameraState("error");
    else setCameraState(enabled ? "enabled" : "disabled");
    setCameraEnabled(enabled);
  }, [enabled, pending, cameraError, setCameraState, setCameraEnabled]);

  const toggle = useCallback(() => {
    const next = !localParticipant.isCameraEnabled;
    useMediaStore.getState().setCameraError(null);
    setPending(true);
    void setLocalCamera(localParticipant, next, useDeviceStore.getState().selectedCameraId)
      .catch((error: unknown) => {
        const mapped = mapDeviceError(error instanceof Error ? error : new Error("Camera failed"));
        useMediaStore.getState().setCameraError(mapped);
        useMediaStore.getState().setCameraState("error");
      })
      .finally(() => setPending(false));
  }, [localParticipant]);

  const enable = useCallback(() => {
    if (!enabled) toggle();
  }, [enabled, toggle]);

  const disable = useCallback(() => {
    if (enabled) toggle();
  }, [enabled, toggle]);

  return {
    enabled,
    pending,
    cameraState,
    mirrorLocal,
    cameraError,
    toggle,
    enable,
    disable,
  };
}
