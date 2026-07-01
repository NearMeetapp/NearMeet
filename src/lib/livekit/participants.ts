import "server-only";

import type { ParticipantInfo, ParticipantPermission } from "livekit-server-sdk";
import { TrackSource } from "livekit-server-sdk";

import { livekitClients } from "./client";
import { livekitDefaults } from "./config";
import { cacheGet, cacheSet, invalidateMeetingLiveKitCache, livekitCacheKeys } from "./cache";
import { logLiveKitAudit } from "./audit";
import { buildVideoGrantForRole } from "./permissions";
import {
  parseParticipantMetadata,
  parseRoomMetadata,
  serializeParticipantMetadata,
  withLiveKitRetry,
} from "./utils";
import type {
  LiveKitParticipantInfo,
  LiveKitParticipantMetadata,
  LiveKitParticipantRole,
} from "@/types/livekit.types";

function mapParticipant(participant: ParticipantInfo): LiveKitParticipantInfo {
  const metadata = parseParticipantMetadata(participant.metadata);
  const permission = participant.permission ?? ({} as ParticipantPermission);
  return {
    sid: participant.sid,
    identity: participant.identity,
    name: participant.name,
    state: participant.state.toString(),
    metadata,
    joinedAt: Number(participant.joinedAt),
    isPublisher: participant.isPublisher,
    permission: {
      canPublish: permission.canPublish,
      canSubscribe: permission.canSubscribe,
      canPublishData: permission.canPublishData,
      canUpdateMetadata: permission.canUpdateMetadata,
      hidden: permission.hidden,
      recorder: permission.recorder,
      canPublishSources: permission.canPublishSources.map(String),
    },
    tracks: participant.tracks.map((track) => ({
      sid: track.sid,
      type: track.type.toString(),
      source: track.source.toString(),
      muted: track.muted,
    })),
  };
}

export async function listLiveKitParticipants(
  meetingId: string,
  roomName: string,
): Promise<LiveKitParticipantInfo[]> {
  const cached = cacheGet<LiveKitParticipantInfo[]>(livekitCacheKeys.participants(meetingId));
  if (cached) return cached;

  const client = await livekitClients.room();
  const participants = await withLiveKitRetry(() => client.listParticipants(roomName));
  const mapped = participants.map(mapParticipant);
  cacheSet(livekitCacheKeys.participants(meetingId), mapped, livekitDefaults.cacheTtlMs);
  return mapped;
}

export async function getLiveKitParticipant(
  roomName: string,
  identity: string,
): Promise<LiveKitParticipantInfo> {
  const client = await livekitClients.room();
  const participant = await withLiveKitRetry(() => client.getParticipant(roomName, identity));
  return mapParticipant(participant);
}

export async function muteLiveKitParticipant(
  meetingId: string,
  roomName: string,
  identity: string,
  trackSid: string,
  muted: boolean,
  actorUserId: string,
): Promise<void> {
  const client = await livekitClients.room();
  await withLiveKitRetry(() => client.mutePublishedTrack(roomName, identity, trackSid, muted));
  invalidateMeetingLiveKitCache(meetingId);
  await logLiveKitAudit("participant.muted", meetingId, actorUserId, {
    identity,
    trackSid,
    muted,
  });
}

export async function removeLiveKitParticipant(
  meetingId: string,
  roomName: string,
  identity: string,
  actorUserId: string,
): Promise<void> {
  const client = await livekitClients.room();
  await withLiveKitRetry(() => client.removeParticipant(roomName, identity));
  invalidateMeetingLiveKitCache(meetingId);
  await logLiveKitAudit("participant.removed", meetingId, actorUserId, { identity });
}

export async function disconnectLiveKitParticipant(
  meetingId: string,
  roomName: string,
  identity: string,
  actorUserId: string,
): Promise<void> {
  await removeLiveKitParticipant(meetingId, roomName, identity, actorUserId);
  await logLiveKitAudit("participant.disconnected", meetingId, actorUserId, { identity });
}

function buildParticipantPermission(
  role: LiveKitParticipantRole,
  roomName: string,
  locked: boolean,
  waitingRoom: boolean,
): Partial<ParticipantPermission> {
  const grant = buildVideoGrantForRole(role, roomName, { locked, waitingRoom });
  return {
    canPublish: grant.video.canPublish ?? false,
    canSubscribe: grant.video.canSubscribe ?? true,
    canPublishData: grant.video.canPublishData ?? true,
    canUpdateMetadata: grant.canUpdateOwnMetadata,
    hidden: grant.hidden,
    recorder: grant.video.recorder ?? false,
    canPublishSources: grant.video.canPublishSources ?? [
      TrackSource.CAMERA,
      TrackSource.MICROPHONE,
    ],
  };
}

export async function promoteLiveKitParticipant(
  meetingId: string,
  roomName: string,
  identity: string,
  role: LiveKitParticipantRole,
  actorUserId: string,
): Promise<LiveKitParticipantInfo> {
  const client = await livekitClients.room();
  const room = await withLiveKitRetry(() => client.listRooms([roomName]));
  const roomMeta = parseRoomMetadata(room[0]?.metadata);
  const permission = buildParticipantPermission(
    role,
    roomName,
    roomMeta?.locked ?? false,
    false,
  );

  const existing = await getLiveKitParticipant(roomName, identity);
  const metadata: LiveKitParticipantMetadata = {
    ...(existing.metadata ?? {
      meetingId,
      userId: identity,
      walletAddress: "",
      role: "PARTICIPANT",
    }),
    role,
  };

  const updated = await withLiveKitRetry(() =>
    client.updateParticipant(roomName, identity, {
      metadata: serializeParticipantMetadata(metadata),
      permission,
    }),
  );

  invalidateMeetingLiveKitCache(meetingId);
  await logLiveKitAudit("participant.promoted", meetingId, actorUserId, { identity, role });
  return mapParticipant(updated);
}

export async function demoteLiveKitParticipant(
  meetingId: string,
  roomName: string,
  identity: string,
  actorUserId: string,
): Promise<LiveKitParticipantInfo> {
  return promoteLiveKitParticipant(
    meetingId,
    roomName,
    identity,
    "PARTICIPANT",
    actorUserId,
  );
}

export async function transferLiveKitHost(
  meetingId: string,
  roomName: string,
  newHostIdentity: string,
  actorUserId: string,
): Promise<void> {
  const participants = await listLiveKitParticipants(meetingId, roomName);
  const client = await livekitClients.room();
  const room = await withLiveKitRetry(() => client.listRooms([roomName]));
  const roomMeta = parseRoomMetadata(room[0]?.metadata);
  const locked = roomMeta?.locked ?? false;

  for (const participant of participants) {
    const currentRole = participant.metadata?.role ?? "PARTICIPANT";
    const nextRole: LiveKitParticipantRole =
      participant.identity === newHostIdentity
        ? "HOST"
        : currentRole === "HOST"
          ? "MODERATOR"
          : currentRole;

    const permission = buildParticipantPermission(nextRole, roomName, locked, false);
    const metadata: LiveKitParticipantMetadata = {
      ...(participant.metadata ?? {
        meetingId,
        userId: participant.identity,
        walletAddress: "",
        role: nextRole,
      }),
      role: nextRole,
    };

    await withLiveKitRetry(() =>
      client.updateParticipant(roomName, participant.identity, {
        metadata: serializeParticipantMetadata(metadata),
        permission,
      }),
    );
  }

  if (roomMeta) {
    await client.updateRoomMetadata(
      roomName,
      JSON.stringify({ ...roomMeta, hostWallet: newHostIdentity }),
    );
  }

  invalidateMeetingLiveKitCache(meetingId);
  await logLiveKitAudit("host.transferred", meetingId, actorUserId, {
    newHostIdentity,
  });
}

export async function admitWaitingParticipant(
  meetingId: string,
  roomName: string,
  identity: string,
  actorUserId: string,
): Promise<LiveKitParticipantInfo> {
  return promoteLiveKitParticipant(
    meetingId,
    roomName,
    identity,
    "PARTICIPANT",
    actorUserId,
  );
}

export async function updateLiveKitParticipantMetadata(
  roomName: string,
  identity: string,
  metadata: LiveKitParticipantMetadata,
): Promise<LiveKitParticipantInfo> {
  const client = await livekitClients.room();
  const updated = await withLiveKitRetry(() =>
    client.updateParticipant(roomName, identity, {
      metadata: serializeParticipantMetadata(metadata),
    }),
  );
  return mapParticipant(updated);
}
