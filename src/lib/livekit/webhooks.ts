import "server-only";

import type { WebhookEvent } from "livekit-server-sdk";

import { prisma } from "@/lib/db";

import { cacheSet, livekitCacheKeys } from "./cache";
import { logLiveKitWebhook } from "./audit";
import { syncRecordingFromEgress } from "./recording";
import { invalidateRoomCache } from "./rooms";
import { parseRoomMetadata } from "./utils";

export async function handleLiveKitWebhookEvent(event: WebhookEvent): Promise<void> {
  cacheSet(livekitCacheKeys.webhookLastReceived(), new Date().toISOString(), 86_400_000);

  const roomName = event.room?.name;
  const roomMeta = parseRoomMetadata(event.room?.metadata);
  const meetingId = roomMeta?.meetingId ?? null;

  await logLiveKitWebhook(event.event, meetingId, {
    roomName,
    roomSid: event.room?.sid,
    participantIdentity: event.participant?.identity,
    egressId: event.egressInfo?.egressId,
  });

  switch (event.event) {
    case "room_started":
      await handleRoomStarted(event, meetingId);
      break;
    case "room_finished":
      await handleRoomFinished(event, meetingId);
      break;
    case "participant_joined":
      await handleParticipantJoined(event, meetingId);
      break;
    case "participant_left":
    case "participant_connection_aborted":
      await handleParticipantLeft(event, meetingId);
      break;
    case "track_published":
      await handleTrackPublished(event, meetingId, true);
      break;
    case "track_unpublished":
      await handleTrackPublished(event, meetingId, false);
      break;
    case "egress_started":
    case "egress_updated":
    case "egress_ended":
      await handleEgressEvent(event, meetingId);
      break;
    case "ingress_started":
    case "ingress_ended":
      await handleIngressEvent(event, meetingId);
      break;
    default:
      break;
  }

  if (meetingId) invalidateRoomCache(meetingId);
}

async function handleRoomStarted(event: WebhookEvent, meetingId: string | null) {
  if (!meetingId || !event.room) return;
  await prisma.meeting.updateMany({
    where: { id: meetingId, deletedAt: null },
    data: {
      livekitRoomName: event.room.name,
      livekitRoomSid: event.room.sid,
      livekitCreatedAt: new Date(),
      status: "ACTIVE",
      startedAt: new Date(),
    },
  });
}

async function handleRoomFinished(event: WebhookEvent, meetingId: string | null) {
  if (!meetingId) return;
  await prisma.meeting.updateMany({
    where: { id: meetingId, deletedAt: null },
    data: {
      livekitEndedAt: new Date(),
      status: "ENDED",
      endedAt: new Date(),
    },
  });
}

async function findParticipantByIdentity(meetingId: string, identity: string) {
  return prisma.meetingParticipant.findFirst({
    where: {
      meetingId,
      deletedAt: null,
      OR: [{ userId: identity }, { livekitSid: identity }],
    },
  });
}

async function handleParticipantJoined(event: WebhookEvent, meetingId: string | null) {
  if (!meetingId || !event.participant) return;
  const identity = event.participant.identity;
  const existing = await findParticipantByIdentity(meetingId, identity);

  if (existing) {
    await prisma.meetingParticipant.update({
      where: { id: existing.id },
      data: {
        livekitSid: event.participant.sid,
        status: "JOINED",
        joinedAt: new Date(),
        displayName: event.participant.name || existing.displayName,
      },
    });
  }

  await prisma.meetingEvent.create({
    data: {
      meetingId,
      userId: identity,
      eventType: "JOINED",
      metadata: {
        livekitSid: event.participant.sid,
        identity,
      },
    },
  });
}

async function handleParticipantLeft(event: WebhookEvent, meetingId: string | null) {
  if (!meetingId || !event.participant) return;
  const identity = event.participant.identity;
  const existing = await findParticipantByIdentity(meetingId, identity);

  if (existing) {
    await prisma.meetingParticipant.update({
      where: { id: existing.id },
      data: {
        status: "LEFT",
        leftAt: new Date(),
      },
    });
  }

  await prisma.meetingEvent.create({
    data: {
      meetingId,
      userId: identity,
      eventType: "LEFT",
      metadata: {
        livekitSid: event.participant.sid,
        identity,
        reason: event.event,
      },
    },
  });
}

async function handleTrackPublished(
  event: WebhookEvent,
  meetingId: string | null,
  published: boolean,
) {
  if (!meetingId || !event.participant || !event.track) return;
  const source = event.track.source.toString();
  let eventType: "CAMERA_ON" | "CAMERA_OFF" | "SCREEN_SHARE_START" | "SCREEN_SHARE_STOP" | "MUTED" | "UNMUTED" =
    published ? "CAMERA_ON" : "CAMERA_OFF";

  if (source.includes("SCREEN")) {
    eventType = published ? "SCREEN_SHARE_START" : "SCREEN_SHARE_STOP";
  } else if (source.includes("MICROPHONE")) {
    eventType = published ? "UNMUTED" : "MUTED";
  }

  await prisma.meetingEvent.create({
    data: {
      meetingId,
      userId: event.participant.identity,
      eventType,
      metadata: {
        trackSid: event.track.sid,
        source,
        published,
      },
    },
  });
}

async function handleEgressEvent(event: WebhookEvent, meetingId: string | null) {
  if (!meetingId || !event.egressInfo?.egressId) return;
  await syncRecordingFromEgress(meetingId, event.egressInfo.egressId);

  const eventType =
    event.event === "egress_started" ? "RECORDING_STARTED" : "RECORDING_ENDED";
  if (event.event === "egress_started" || event.event === "egress_ended") {
    await prisma.meetingEvent.create({
      data: {
        meetingId,
        eventType,
        metadata: {
          egressId: event.egressInfo.egressId,
          status: event.egressInfo.status.toString(),
        },
      },
    });
  }
}

async function handleIngressEvent(event: WebhookEvent, meetingId: string | null) {
  if (!meetingId || !event.ingressInfo) return;
  await prisma.activityLog.create({
    data: {
      meetingId,
      action: `livekit.ingress.${event.event.replace("ingress_", "")}`,
      metadata: {
        ingressId: event.ingressInfo.ingressId,
        roomName: event.ingressInfo.roomName,
      },
    },
  });
}

export async function verifyAndProcessWebhook(
  body: string,
  authHeader: string | null,
  receive: (body: string, authHeader?: string) => Promise<WebhookEvent>,
): Promise<WebhookEvent> {
  if (!authHeader) {
    throw new Error("Missing LiveKit authorization header");
  }
  const event = await receive(body, authHeader);
  await handleLiveKitWebhookEvent(event);
  return event;
}
