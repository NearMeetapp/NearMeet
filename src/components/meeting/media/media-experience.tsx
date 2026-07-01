"use client";

import { memo } from "react";

import {
  useActiveSpeaker,
  useCamera,
  useMediaDevicesManager,
  useMicrophone,
} from "@/hooks/meeting/media";
import { useMeetingRoom } from "@/hooks/meeting-room";
import { useMediaStore } from "@/stores/media.store";
import { useScreenShareStore } from "@/stores/screen-share.store";
import { cn } from "@/lib/utils";
import { CollaborationProvider } from "@/components/meeting/collaboration/collaboration-provider";
import { ExperienceProvider } from "@/components/meeting/experience/experience-provider";
import { MeetingFooter } from "@/components/meeting/footer/meeting-footer";
import { LayoutSwitcher } from "./layouts/layout-switcher";
import { ParticipantGrid } from "./participants/participant-grid";
import { NetworkBadge } from "./connection/network-badge";
import { MediaErrorCard, PermissionDialog } from "./errors/media-error-card";
import { MicLevelMeter } from "./audio/mic-level-meter";

export interface MediaExperienceProps {
  onLeave: () => void;
  className?: string;
}

export const MediaExperience = memo(function MediaExperience({
  onLeave,
  className,
}: MediaExperienceProps) {
  useMeetingRoom();
  useActiveSpeaker();
  useMediaDevicesManager();

  const { cameraError, toggle: toggleCamera } = useCamera();
  const { micError, micLevel } = useMicrophone();
  const shareError = useScreenShareStore((s) => s.error);
  const cameraState = useMediaStore((s) => s.cameraState);
  const micState = useMediaStore((s) => s.micState);

  return (
    <CollaborationProvider>
      <ExperienceProvider>
      <div className={cn("flex min-h-0 flex-1 flex-col gap-3", className)}>
      <div className="flex shrink-0 items-center justify-between gap-2">
        <LayoutSwitcher />
        <div className="flex items-center gap-3">
          <MicLevelMeter level={micLevel} className="hidden sm:flex" />
          <NetworkBadge />
        </div>
      </div>

      {(cameraError?.code === "permission_denied" || micError?.code === "permission_denied") && (
        <PermissionDialog
          device={cameraError ? "camera" : "microphone"}
          onDismiss={() => {
            useMediaStore.getState().setCameraError(null);
            useMediaStore.getState().setMicError(null);
          }}
        />
      )}

      {cameraError && cameraError.code !== "permission_denied" && (
        <MediaErrorCard error={cameraError} onRetry={toggleCamera} />
      )}
      {micError && micError.code !== "permission_denied" && (
        <MediaErrorCard error={micError} />
      )}
      {shareError && <MediaErrorCard error={shareError} />}

      {(cameraState === "loading" || micState === "loading") && (
        <p className="sr-only" aria-live="polite">
          Enabling media…
        </p>
      )}

      <ParticipantGrid className="min-h-[50vh]" />
      <MeetingFooter onLeave={onLeave} />
      </div>
      </ExperienceProvider>
    </CollaborationProvider>
  );
});
