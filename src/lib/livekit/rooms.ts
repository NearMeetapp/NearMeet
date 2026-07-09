import "server-only";

import type { Room } from "livekit-server-sdk";

import { livekitClients } from "./client";
import { livekitDefaults } from "./config";
import { assertLiveKitConfigured } from "./validate";
import {
  cacheDelete,
  cacheGet,
  cacheSet,
  invalidateMeetingLiveKitCache,
  livekitCacheKeys,
} from "./cache";
import { logLiveKitAudit } from "./audit";
import {
  buildRoomName,
  parseRoomMetadata,
  serializeRoomMetadata,
  withLiveKitRetry,
} from "./utils";
import type { LiveKitRoomInfo, LiveKitRoomMetadata } from "@/types/livekit.types";

function mapRoom(room: Room): LiveKitRoomInfo {
  const metadata = parseRoomMetadata(room.metadata);
  return {
    sid: room.sid,
    name: room.name,
    numParticipants: room.numParticipants,
    maxParticipants: room.maxParticipants,
    metadata,
    creationTime: Number(room.creationTime),
    emptyTimeout: room.emptyTimeout,
    departureTimeout: room.departureTimeout,
    activeRecording: room.activeRecording,
    locked: metadata?.locked ?? false,
  };
}

export async function createLiveKitRoom(input: {
  meetingId: string;
  meetingCode: string;
  hostWallet: string;
  workspaceId?: string | null;
  meetingType: string;
  visibility: string;
  createdBy: string;
  maxParticipants?: number;
  emptyTimeout?: number;
  waitingRoomEnabled?: boolean;
  expiresAt?: Date | null;
}): Promise<LiveKitRoomInfo> {
  assertLiveKitConfigured();
  const roomName = buildRoomName(input.meetingCode);
  const metadata: LiveKitRoomMetadata = {
    meetingId: input.meetingId,
    hostWallet: input.hostWallet,
    workspaceId: input.workspaceId ?? null,
    meetingType: input.meetingType,
    visibility: input.visibility,
    createdBy: input.createdBy,
    locked: false,
    waitingRoomEnabled: input.waitingRoomEnabled ?? true,
    expiresAt: input.expiresAt?.toISOString() ?? null,
  };

  const client = await livekitClients.room();
  const room = await withLiveKitRetry(() =>
    client.createRoom({
      name: roomName,
      emptyTimeout: input.emptyTimeout ?? livekitDefaults.emptyTimeout,
      departureTimeout: livekitDefaults.departureTimeout,
      maxParticipants: input.maxParticipants ?? livekitDefaults.maxParticipants,
      metadata: serializeRoomMetadata(metadata),
    }),
  );

  await logLiveKitAudit("room.created", input.meetingId, input.createdBy, {
    roomName,
    sid: room.sid,
  });

  const info = mapRoom(room);
  cacheSet(livekitCacheKeys.room(input.meetingId), info, livekitDefaults.cacheTtlMs);
  return info;
}

export async function getLiveKitRoom(meetingId: string, roomName: string): Promise<LiveKitRoomInfo | null> {
  const cached = cacheGet<LiveKitRoomInfo>(livekitCacheKeys.room(meetingId));
  if (cached) return cached;

  const client = await livekitClients.room();
  const rooms = await withLiveKitRetry(() => client.listRooms([roomName]));
  const room = rooms[0];
  if (!room) return null;

  const info = mapRoom(room);
  cacheSet(livekitCacheKeys.room(meetingId), info, livekitDefaults.cacheTtlMs);
  return info;
}

export async function listLiveKitRooms(names?: string[]): Promise<LiveKitRoomInfo[]> {
  const client = await livekitClients.room();
  const rooms = await withLiveKitRetry(() => client.listRooms(names));
  return rooms.map(mapRoom);
}

export async function updateLiveKitRoomMetadata(
  meetingId: string,
  roomName: string,
  metadata: LiveKitRoomMetadata,
): Promise<LiveKitRoomInfo> {
  const client = await livekitClients.room();
  const room = await withLiveKitRetry(() =>
    client.updateRoomMetadata(roomName, serializeRoomMetadata(metadata)),
  );
  invalidateMeetingLiveKitCache(meetingId);
  return mapRoom(room);
}

export async function deleteLiveKitRoom(
  meetingId: string,
  roomName: string,
  userId?: string,
): Promise<void> {
  const client = await livekitClients.room();
  await withLiveKitRetry(() => client.deleteRoom(roomName));
  invalidateMeetingLiveKitCache(meetingId);
  await logLiveKitAudit("room.deleted", meetingId, userId ?? null, { roomName });
}

export async function closeLiveKitRoom(
  meetingId: string,
  roomName: string,
  userId?: string,
): Promise<void> {
  await deleteLiveKitRoom(meetingId, roomName, userId);
  await logLiveKitAudit("room.closed", meetingId, userId ?? null, { roomName });
}

export async function endLiveKitRoom(
  meetingId: string,
  roomName: string,
  userId?: string,
): Promise<void> {
  await closeLiveKitRoom(meetingId, roomName, userId);
  await logLiveKitAudit("room.ended", meetingId, userId ?? null, { roomName });
}

export async function lockLiveKitRoom(
  meetingId: string,
  roomName: string,
  userId: string,
): Promise<LiveKitRoomInfo> {
  const existing = await getLiveKitRoom(meetingId, roomName);
  const metadata: LiveKitRoomMetadata = {
    ...(existing?.metadata ?? {
      meetingId,
      hostWallet: "",
      meetingType: "INSTANT",
      visibility: "PUBLIC",
      createdBy: userId,
    }),
    locked: true,
  };
  const info = await updateLiveKitRoomMetadata(meetingId, roomName, metadata);
  await logLiveKitAudit("room.locked", meetingId, userId, { roomName });
  return info;
}

export async function unlockLiveKitRoom(
  meetingId: string,
  roomName: string,
  userId: string,
): Promise<LiveKitRoomInfo> {
  const existing = await getLiveKitRoom(meetingId, roomName);
  const metadata: LiveKitRoomMetadata = {
    ...(existing?.metadata ?? {
      meetingId,
      hostWallet: "",
      meetingType: "INSTANT",
      visibility: "PUBLIC",
      createdBy: userId,
    }),
    locked: false,
  };
  const info = await updateLiveKitRoomMetadata(meetingId, roomName, metadata);
  await logLiveKitAudit("room.unlocked", meetingId, userId, { roomName });
  return info;
}

export async function cleanupExpiredLiveKitRooms(): Promise<number> {
  const rooms = await listLiveKitRooms();
  let cleaned = 0;
  const now = Date.now();

  for (const room of rooms) {
    const expiresAt = room.metadata?.expiresAt;
    if (expiresAt && new Date(expiresAt).getTime() <= now) {
      await deleteLiveKitRoom(room.metadata!.meetingId, room.name);
      cleaned += 1;
      continue;
    }
    if (room.numParticipants === 0 && room.emptyTimeout > 0) {
      const ageMs = now - room.creationTime * 1000;
      if (ageMs > room.emptyTimeout * 1000) {
        await deleteLiveKitRoom(room.metadata?.meetingId ?? room.sid, room.name);
        cleaned += 1;
      }
    }
  }

  return cleaned;
}

export function invalidateRoomCache(meetingId: string): void {
  invalidateMeetingLiveKitCache(meetingId);
  cacheDelete(livekitCacheKeys.health());
}
