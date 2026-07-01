import "server-only";

import { prisma } from "@/lib/db";

import { logLiveKitAudit } from "./audit";
import {
  getRecordingStatus,
  listRecordings,
  mapEgressToRecordingRecord,
  startRecordingByMode,
  stopRecording,
} from "./egress";
import type { LiveKitRecordingInfo, LiveKitRecordingMode } from "@/types/livekit.types";

export async function createRecordingRecord(
  meetingId: string,
  egressId: string,
  userId: string,
): Promise<{ id: string; egressId: string }> {
  const recording = await prisma.meetingRecording.create({
    data: {
      meetingId,
      status: "RECORDING",
      livekitId: egressId,
      startedAt: new Date(),
    },
  });

  await logLiveKitAudit("recording.record_created", meetingId, userId, {
    recordingId: recording.id,
    egressId,
  });

  return { id: recording.id, egressId };
}

export async function syncRecordingFromEgress(meetingId: string, egressId: string) {
  const egress = await getRecordingStatus(egressId);
  if (!egress) return null;

  const mapped = mapEgressToRecordingRecord(meetingId, egress);
  const existing = await prisma.meetingRecording.findFirst({
    where: { meetingId, livekitId: egressId, deletedAt: null },
  });

  if (existing) {
    return prisma.meetingRecording.update({
      where: { id: existing.id },
      data: {
        status: mapped.status,
        startedAt: mapped.startedAt ?? existing.startedAt,
        endedAt: mapped.endedAt,
        durationSecs: mapped.durationSecs,
        url: mapped.url ?? existing.url,
        fileSize: mapped.fileSize ?? existing.fileSize,
      },
    });
  }

  return prisma.meetingRecording.create({
    data: {
      meetingId,
      livekitId: egressId,
      status: mapped.status,
      startedAt: mapped.startedAt,
      endedAt: mapped.endedAt,
      durationSecs: mapped.durationSecs,
      url: mapped.url,
      fileSize: mapped.fileSize,
    },
  });
}

export async function startMeetingRecording(input: {
  meetingId: string;
  roomName: string;
  userId: string;
  mode: LiveKitRecordingMode;
  participantIdentity?: string;
  trackId?: string;
}) {
  const egress = await startRecordingByMode(input);
  const record = await createRecordingRecord(input.meetingId, egress.egressId, input.userId);
  return { egress, record };
}

export async function stopMeetingRecording(
  meetingId: string,
  egressId: string,
  userId: string,
) {
  const egress = await stopRecording(egressId, meetingId, userId);
  await syncRecordingFromEgress(meetingId, egressId);
  return egress;
}

export async function listMeetingRecordings(
  meetingId: string,
  roomName: string,
): Promise<LiveKitRecordingInfo[]> {
  const egressList = await listRecordings(roomName);
  const dbRecords = await prisma.meetingRecording.findMany({
    where: { meetingId, deletedAt: null },
  });

  return egressList.map((egress) => {
    const db = dbRecords.find((r) => r.livekitId === egress.egressId);
    const mapped = mapEgressToRecordingRecord(meetingId, egress);
    return {
      id: db?.id ?? egress.egressId,
      meetingId,
      egressId: egress.egressId,
      status: mapped.status,
      startedAt: mapped.startedAt?.toISOString() ?? null,
      endedAt: mapped.endedAt?.toISOString() ?? null,
      storagePath: mapped.url,
      durationSecs: mapped.durationSecs,
      fileSize: mapped.fileSize,
    };
  });
}
