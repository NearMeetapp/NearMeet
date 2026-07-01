import "server-only";

import { prisma } from "@/lib/db";

import { listLiveKitParticipants } from "./participants";
import type {
  LiveKitConnectionQuality,
  LiveKitPresenceSnapshot,
  LiveKitPresenceState,
} from "@/types/livekit.types";

function mapConnectionQuality(value: string | undefined): LiveKitConnectionQuality {
  switch (value?.toLowerCase()) {
    case "excellent":
      return "excellent";
    case "good":
      return "good";
    case "poor":
      return "poor";
    case "lost":
      return "lost";
    default:
      return "unknown";
  }
}

function derivePresenceState(participant: {
  state: string;
  permission: { canPublish: boolean };
  tracks: Array<{ source: string; muted: boolean }>;
}): LiveKitPresenceState {
  if (participant.state.includes("DISCONNECTED")) return "left";
  if (participant.state.includes("RECONNECTING")) return "reconnecting";

  const screen = participant.tracks.some(
    (t) => t.source.includes("SCREEN") && !t.muted,
  );
  if (screen) return "screen_share";

  const camera = participant.tracks.find((t) => t.source.includes("CAMERA"));
  const mic = participant.tracks.find((t) => t.source.includes("MICROPHONE"));

  if (mic && !mic.muted) return "speaking";
  if (mic?.muted) return "muted";
  if (camera && !camera.muted) return "camera_on";
  if (camera?.muted) return "camera_off";
  return "joined";
}

export async function getMeetingPresenceSnapshots(
  meetingId: string,
  roomName: string,
): Promise<LiveKitPresenceSnapshot[]> {
  const participants = await listLiveKitParticipants(meetingId, roomName);
  const dbParticipants = await prisma.meetingParticipant.findMany({
    where: { meetingId, deletedAt: null },
  });

  const now = Date.now();

  return participants.map((p) => {
    const db = dbParticipants.find(
      (row) => row.userId === p.identity || row.livekitSid === p.sid,
    );
    const joinedAt = p.joinedAt > 0 ? p.joinedAt * 1000 : db?.joinedAt?.getTime() ?? now;
    const mic = p.tracks.find((t) => t.source.includes("MICROPHONE"));
    const camera = p.tracks.find((t) => t.source.includes("CAMERA"));
    const screen = p.tracks.some((t) => t.source.includes("SCREEN") && !t.muted);

    return {
      participantId: db?.id ?? p.sid,
      identity: p.identity,
      state: derivePresenceState(p),
      speaking: !!mic && !mic.muted,
      muted: mic?.muted ?? true,
      cameraEnabled: !!camera && !camera.muted,
      screenSharing: screen,
      connectionQuality: mapConnectionQuality(undefined),
      networkType: null,
      durationSecs: Math.max(0, Math.floor((now - joinedAt) / 1000)),
      updatedAt: new Date().toISOString(),
    };
  });
}

export async function recordParticipantMetrics(
  meetingId: string,
  participantId: string,
  snapshot: Pick<
    LiveKitPresenceSnapshot,
    "speaking" | "muted" | "cameraEnabled" | "connectionQuality"
  >,
): Promise<void> {
  await prisma.participantMetrics.create({
    data: {
      meetingId,
      participantId,
      audioLevel: snapshot.speaking ? 1 : 0,
      videoEnabled: snapshot.cameraEnabled,
      audioEnabled: !snapshot.muted,
      networkQuality: snapshot.connectionQuality,
    },
  });
}

export async function syncPresenceToDatabase(
  meetingId: string,
  roomName: string,
): Promise<LiveKitPresenceSnapshot[]> {
  const snapshots = await getMeetingPresenceSnapshots(meetingId, roomName);
  for (const snapshot of snapshots) {
    if (snapshot.participantId.length === 36) {
      await recordParticipantMetrics(meetingId, snapshot.participantId, snapshot).catch(
        () => undefined,
      );
    }
  }
  return snapshots;
}
