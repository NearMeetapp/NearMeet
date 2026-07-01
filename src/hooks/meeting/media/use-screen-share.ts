"use client";

import { useCallback, useEffect } from "react";
import { useTrackToggle, useParticipants } from "@livekit/components-react";
import { Track } from "livekit-client";

import { useScreenShareStore } from "@/stores/screen-share.store";
import { useParticipantGridStore } from "@/stores/participant-grid.store";
import type { MediaErrorInfo } from "@/types/media.types";

function mapShareError(error: Error): MediaErrorInfo {
  if (error.name === "NotAllowedError") {
    return { code: "permission_denied", message: "Screen share permission denied", recoverable: true };
  }
  return { code: "share_failed", message: error.message, recoverable: true };
}

export function useScreenShare() {
  const { buttonProps, enabled, pending } = useTrackToggle({
    source: Track.Source.ScreenShare,
    onDeviceError: (error) => {
      useScreenShareStore.getState().setError(mapShareError(error));
      useScreenShareStore.getState().setLoading(false);
    },
  });

  const participants = useParticipants();
  const isSharing = useScreenShareStore((s) => s.isSharing);
  const isLoading = useScreenShareStore((s) => s.isLoading);
  const error = useScreenShareStore((s) => s.error);
  const setSharing = useScreenShareStore((s) => s.setSharing);
  const setLoading = useScreenShareStore((s) => s.setLoading);
  const setPresenter = useScreenShareStore((s) => s.setPresenter);
  const setLayoutMode = useParticipantGridStore((s) => s.setLayoutMode);

  useEffect(() => {
    setSharing(enabled);
    setLoading(pending);
    if (enabled) {
      setLayoutMode("speaker");
      const local = participants.find((p) => p.isLocal);
      if (local) setPresenter(local.identity);
    } else {
      setPresenter(null);
    }
  }, [enabled, pending, participants, setSharing, setLoading, setPresenter, setLayoutMode]);

  const toggle = useCallback(() => {
    useScreenShareStore.getState().setError(null);
    setLoading(true);
    buttonProps.onClick?.({} as React.MouseEvent<HTMLButtonElement>);
  }, [buttonProps, setLoading]);

  const stop = useCallback(() => {
    if (enabled) toggle();
  }, [enabled, toggle]);

  return { enabled, isSharing, isLoading, error, toggle, stop };
}
