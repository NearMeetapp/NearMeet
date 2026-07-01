import type { VideoGrant } from "livekit-server-sdk";
import { TrackSource } from "livekit-server-sdk";

import type { LiveKitParticipantRole } from "@/types/livekit.types";

export interface LiveKitPermissionGrant {
  video: VideoGrant;
  hidden: boolean;
  canUpdateOwnMetadata: boolean;
}

const SCREEN_SOURCES = [TrackSource.SCREEN_SHARE, TrackSource.SCREEN_SHARE_AUDIO];
const AV_SOURCES = [TrackSource.CAMERA, TrackSource.MICROPHONE, ...SCREEN_SOURCES];

export function buildVideoGrantForRole(
  role: LiveKitParticipantRole,
  roomName: string,
  options?: { waitingRoom?: boolean; locked?: boolean },
): LiveKitPermissionGrant {
  const waitingRoom = options?.waitingRoom ?? false;
  const locked = options?.locked ?? false;

  switch (role) {
    case "HOST":
      return {
        hidden: false,
        canUpdateOwnMetadata: true,
        video: {
          room: roomName,
          roomJoin: true,
          roomAdmin: true,
          roomRecord: true,
          canPublish: !locked,
          canSubscribe: true,
          canPublishData: true,
          canPublishSources: AV_SOURCES,
          canUpdateOwnMetadata: true,
        },
      };
    case "MODERATOR":
      return {
        hidden: false,
        canUpdateOwnMetadata: true,
        video: {
          room: roomName,
          roomJoin: true,
          roomAdmin: true,
          canPublish: !locked,
          canSubscribe: true,
          canPublishData: true,
          canPublishSources: AV_SOURCES,
          canUpdateOwnMetadata: true,
        },
      };
    case "PARTICIPANT":
      return {
        hidden: false,
        canUpdateOwnMetadata: true,
        video: {
          room: roomName,
          roomJoin: true,
          canPublish: !locked && !waitingRoom,
          canSubscribe: !waitingRoom,
          canPublishData: !waitingRoom,
          canPublishSources: AV_SOURCES,
          canUpdateOwnMetadata: true,
        },
      };
    case "VIEWER":
      return {
        hidden: false,
        canUpdateOwnMetadata: false,
        video: {
          room: roomName,
          roomJoin: true,
          canPublish: false,
          canSubscribe: !waitingRoom,
          canPublishData: false,
          canUpdateOwnMetadata: false,
        },
      };
    case "GUEST":
      return {
        hidden: false,
        canUpdateOwnMetadata: true,
        video: {
          room: roomName,
          roomJoin: true,
          canPublish: !locked && !waitingRoom,
          canSubscribe: !waitingRoom,
          canPublishData: !waitingRoom,
          canPublishSources: [TrackSource.CAMERA, TrackSource.MICROPHONE],
          canUpdateOwnMetadata: true,
        },
      };
    default:
      return buildVideoGrantForRole("PARTICIPANT", roomName, options);
  }
}

export function roleCanRecord(role: LiveKitParticipantRole): boolean {
  return role === "HOST" || role === "MODERATOR";
}

export function roleCanAdmin(role: LiveKitParticipantRole): boolean {
  return role === "HOST" || role === "MODERATOR";
}

export function normalizeLiveKitRole(
  role: string | undefined,
  isCreator: boolean,
): LiveKitParticipantRole {
  if (isCreator) return "HOST";
  switch (role?.toUpperCase()) {
    case "HOST":
    case "MODERATOR":
    case "PARTICIPANT":
    case "VIEWER":
    case "GUEST":
      return role.toUpperCase() as LiveKitParticipantRole;
    default:
      return "PARTICIPANT";
  }
}
