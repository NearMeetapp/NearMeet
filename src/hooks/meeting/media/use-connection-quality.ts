"use client";

import { useConnectionQualityIndicator } from "@livekit/components-react";
import type { Participant } from "livekit-client";

import { mapLiveKitQuality } from "@/utils/media/grid-layout";
import type { ConnectionQualityLevel } from "@/types/media.types";

export function useConnectionQuality(participant?: Participant): ConnectionQualityLevel {
  const { quality } = useConnectionQualityIndicator({ participant });
  return mapLiveKitQuality(quality);
}

export function useParticipantPermissions() {
  return {
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
  };
}
