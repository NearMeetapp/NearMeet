"use client";

import { useCallback, useEffect } from "react";
import { useTrackToggle } from "@livekit/components-react";
import { Track } from "livekit-client";

import { useMediaStore } from "@/stores/media.store";
import { useDeviceStore } from "@/stores/device.store";
import type { MediaErrorInfo } from "@/types/media.types";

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
  const { buttonProps, enabled, pending } = useTrackToggle({
    source: Track.Source.Camera,
    captureOptions: {
      deviceId: useDeviceStore.getState().selectedCameraId ?? undefined,
      resolution: useMediaStore.getState().hdVideo ? { width: 1280, height: 720 } : { width: 640, height: 360 },
    },
    onDeviceError: (error) => {
      useMediaStore.getState().setCameraError(mapDeviceError(error));
      useMediaStore.getState().setCameraState("error");
    },
  });

  const cameraState = useMediaStore((s) => s.cameraState);
  const mirrorLocal = useMediaStore((s) => s.mirrorLocal);
  const cameraError = useMediaStore((s) => s.cameraError);
  const setCameraState = useMediaStore((s) => s.setCameraState);
  const setCameraEnabled = useDeviceStore((s) => s.setCameraEnabled);

  useEffect(() => {
    if (pending) setCameraState("loading");
    else if (cameraError) setCameraState("error");
    else setCameraState(enabled ? "enabled" : "disabled");
    setCameraEnabled(enabled);
  }, [enabled, pending, cameraError, setCameraState, setCameraEnabled]);

  const toggle = useCallback(() => {
    useMediaStore.getState().setCameraError(null);
    buttonProps.onClick?.({} as React.MouseEvent<HTMLButtonElement>);
  }, [buttonProps]);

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
