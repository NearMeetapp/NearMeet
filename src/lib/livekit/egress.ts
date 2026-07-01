import "server-only";

import {
  EncodedFileOutput,
  EncodedFileType,
  S3Upload,
} from "livekit-server-sdk";

import { livekitClients } from "./client";
import { livekitEnv } from "./config";
import { logLiveKitAudit } from "./audit";
import {
  extractStoragePathFromEgress,
  mapEgressStatusToRecordingStatus,
  withLiveKitRetry,
} from "./utils";
import type { LiveKitRecordingMode } from "@/types/livekit.types";

function buildS3Upload(): S3Upload {
  return new S3Upload({
    accessKey: livekitEnv.recording.accessKey,
    secret: livekitEnv.recording.secretKey,
    bucket: livekitEnv.recording.bucket,
    region: livekitEnv.recording.region,
  });
}

function buildFileOutput(pathPrefix: string): EncodedFileOutput {
  return new EncodedFileOutput({
    fileType: EncodedFileType.MP4,
    filepath: `${pathPrefix}/{room_name}-{time}.mp4`,
    output: {
      case: "s3",
      value: buildS3Upload(),
    },
  });
}

export async function startRoomCompositeRecording(input: {
  meetingId: string;
  roomName: string;
  userId: string;
  audioOnly?: boolean;
  videoOnly?: boolean;
}) {
  const client = await livekitClients.egress();
  const output = buildFileOutput(`recordings/${input.meetingId}/composite`);
  const info = await withLiveKitRetry(() =>
    client.startRoomCompositeEgress(input.roomName, output, {
      audioOnly: input.audioOnly,
      videoOnly: input.videoOnly,
    }),
  );

  await logLiveKitAudit("recording.started", input.meetingId, input.userId, {
    egressId: info.egressId,
    mode: "composite",
  });

  return info;
}

export async function startParticipantRecording(input: {
  meetingId: string;
  roomName: string;
  identity: string;
  userId: string;
  screenShare?: boolean;
}) {
  const client = await livekitClients.egress();
  const output = {
    file: buildFileOutput(`recordings/${input.meetingId}/participants/${input.identity}`),
  };
  const info = await withLiveKitRetry(() =>
    client.startParticipantEgress(input.roomName, input.identity, output, {
      screenShare: input.screenShare,
    }),
  );

  await logLiveKitAudit("recording.started", input.meetingId, input.userId, {
    egressId: info.egressId,
    mode: input.screenShare ? "screen_share" : "participant",
    identity: input.identity,
  });

  return info;
}

export async function startTrackRecording(input: {
  meetingId: string;
  roomName: string;
  trackId: string;
  userId: string;
}) {
  const client = await livekitClients.egress();
  const output = buildFileOutput(`recordings/${input.meetingId}/tracks/${input.trackId}`);
  const info = await withLiveKitRetry(() =>
    client.startTrackEgress(input.roomName, output, input.trackId),
  );

  await logLiveKitAudit("recording.started", input.meetingId, input.userId, {
    egressId: info.egressId,
    mode: "track",
    trackId: input.trackId,
  });

  return info;
}

export async function startRecordingByMode(input: {
  meetingId: string;
  roomName: string;
  userId: string;
  mode: LiveKitRecordingMode;
  participantIdentity?: string;
  trackId?: string;
}) {
  switch (input.mode) {
    case "composite":
      return startRoomCompositeRecording({
        meetingId: input.meetingId,
        roomName: input.roomName,
        userId: input.userId,
      });
    case "audio_only":
      return startRoomCompositeRecording({
        meetingId: input.meetingId,
        roomName: input.roomName,
        userId: input.userId,
        audioOnly: true,
      });
    case "video_only":
      return startRoomCompositeRecording({
        meetingId: input.meetingId,
        roomName: input.roomName,
        userId: input.userId,
        videoOnly: true,
      });
    case "participant":
      if (!input.participantIdentity) {
        throw new Error("participantIdentity is required for participant recording");
      }
      return startParticipantRecording({
        meetingId: input.meetingId,
        roomName: input.roomName,
        identity: input.participantIdentity,
        userId: input.userId,
      });
    case "screen_share":
      if (!input.participantIdentity) {
        throw new Error("participantIdentity is required for screen share recording");
      }
      return startParticipantRecording({
        meetingId: input.meetingId,
        roomName: input.roomName,
        identity: input.participantIdentity,
        userId: input.userId,
        screenShare: true,
      });
    case "track":
      if (!input.trackId) {
        throw new Error("trackId is required for track recording");
      }
      return startTrackRecording({
        meetingId: input.meetingId,
        roomName: input.roomName,
        trackId: input.trackId,
        userId: input.userId,
      });
    default:
      return startRoomCompositeRecording({
        meetingId: input.meetingId,
        roomName: input.roomName,
        userId: input.userId,
      });
  }
}

export async function stopRecording(egressId: string, meetingId: string, userId: string) {
  const client = await livekitClients.egress();
  const info = await withLiveKitRetry(() => client.stopEgress(egressId));
  await logLiveKitAudit("recording.stopped", meetingId, userId, { egressId });
  return info;
}

export async function getRecordingStatus(egressId: string) {
  const client = await livekitClients.egress();
  const list = await withLiveKitRetry(() => client.listEgress({ egressId }));
  return list[0] ?? null;
}

export async function listRecordings(roomName?: string) {
  const client = await livekitClients.egress();
  return withLiveKitRetry(() => client.listEgress(roomName ? { roomName } : {}));
}

export function mapEgressToRecordingRecord(
  meetingId: string,
  egress: {
    egressId: string;
    status: { toString(): string } | string;
    startedAt?: bigint;
    endedAt?: bigint;
    fileResults?: Array<{ size?: bigint; filename?: string; location?: string }>;
  },
) {
  const storagePath = extractStoragePathFromEgress(egress);
  const fileSize = egress.fileResults?.[0]?.size ?? null;
  const startedAt = egress.startedAt ? new Date(Number(egress.startedAt) * 1000) : null;
  const endedAt = egress.endedAt ? new Date(Number(egress.endedAt) * 1000) : null;
  const durationSecs =
    startedAt && endedAt
      ? Math.max(0, Math.floor((endedAt.getTime() - startedAt.getTime()) / 1000))
      : null;

  const statusStr =
    typeof egress.status === "string" ? egress.status : egress.status.toString();

  return {
    meetingId,
    livekitId: egress.egressId,
    status: mapEgressStatusToRecordingStatus(statusStr),
    startedAt,
    endedAt,
    durationSecs,
    url: storagePath,
    fileSize,
  };
}
