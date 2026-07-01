import "server-only";

import { AccessToken } from "livekit-server-sdk";

import { livekitDefaults, livekitEnv } from "./config";
import { buildVideoGrantForRole } from "./permissions";
import {
  computeTokenExpiry,
  parseRoomMetadata,
  serializeParticipantMetadata,
  withLiveKitRetry,
} from "./utils";
import type {
  LiveKitParticipantMetadata,
  LiveKitTokenOptions,
  LiveKitTokenResult,
} from "@/types/livekit.types";

export async function generateLiveKitToken(
  options: LiveKitTokenOptions,
): Promise<LiveKitTokenResult> {
  return withLiveKitRetry(async () => {
    const ttl = options.ttl ?? livekitDefaults.tokenTtl;
    const metadata: LiveKitParticipantMetadata = {
      meetingId: options.meetingId,
      userId: options.identity,
      walletAddress: options.walletAddress,
      workspaceId: options.workspaceId ?? null,
      role: options.role,
      displayName: options.name,
    };

    const grant = buildVideoGrantForRole(options.role, options.roomName, {
      waitingRoom: options.waitingRoom,
    });

    const token = new AccessToken(livekitEnv.apiKey, livekitEnv.apiSecret, {
      identity: options.identity,
      name: options.name,
      ttl,
      metadata: serializeParticipantMetadata(metadata),
    });

    token.addGrant(grant.video);
    if (grant.hidden) token.kind = "hidden";

    const jwt = await token.toJwt();

    return {
      token: jwt,
      roomName: options.roomName,
      serverUrl: livekitEnv.wsUrl,
      identity: options.identity,
      role: options.role,
      expiresAt: computeTokenExpiry(ttl),
    };
  });
}

export async function generateHostToken(
  options: Omit<LiveKitTokenOptions, "role">,
): Promise<LiveKitTokenResult> {
  return generateLiveKitToken({ ...options, role: "HOST" });
}

export async function generateViewerToken(
  options: Omit<LiveKitTokenOptions, "role">,
): Promise<LiveKitTokenResult> {
  return generateLiveKitToken({ ...options, role: "VIEWER" });
}

export async function generateParticipantToken(
  options: Omit<LiveKitTokenOptions, "role"> & { role?: LiveKitTokenOptions["role"] },
): Promise<LiveKitTokenResult> {
  return generateLiveKitToken({
    ...options,
    role: options.role ?? "PARTICIPANT",
  });
}

export function resolveWaitingRoomFromMetadata(
  roomMetadataRaw: string | undefined | null,
): boolean {
  const metadata = parseRoomMetadata(roomMetadataRaw);
  return metadata?.waitingRoomEnabled ?? livekitEnv.enableWaitingRoom;
}
