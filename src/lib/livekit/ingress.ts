import "server-only";

import { IngressInput } from "livekit-server-sdk";
import type { CreateIngressOptions } from "livekit-server-sdk";

import { livekitClients } from "./client";
import { logLiveKitAudit } from "./audit";
import { withLiveKitRetry } from "./utils";

/**
 * Ingress infrastructure for RTMP / WHIP streaming.
 * Full streaming UI and workflows are deferred to a future step.
 */

export async function listIngressStreams(roomName?: string) {
  const client = await livekitClients.ingress();
  return withLiveKitRetry(() => client.listIngress({ roomName }));
}

export async function createRtmpIngress(input: {
  meetingId: string;
  roomName: string;
  participantIdentity: string;
  participantName: string;
  userId: string;
}) {
  const client = await livekitClients.ingress();
  const options: CreateIngressOptions = {
    name: `${input.roomName}-rtmp`,
    roomName: input.roomName,
    participantIdentity: input.participantIdentity,
    participantName: input.participantName,
  };

  const info = await withLiveKitRetry(() => client.createIngress(IngressInput.RTMP_INPUT, options));
  await logLiveKitAudit("ingress.rtmp.created", input.meetingId, input.userId, {
    ingressId: info.ingressId,
    roomName: input.roomName,
  });
  return info;
}

export async function createWhipIngress(input: {
  meetingId: string;
  roomName: string;
  participantIdentity: string;
  participantName: string;
  userId: string;
}) {
  const client = await livekitClients.ingress();
  const options: CreateIngressOptions = {
    name: `${input.roomName}-whip`,
    roomName: input.roomName,
    participantIdentity: input.participantIdentity,
    participantName: input.participantName,
  };

  const info = await withLiveKitRetry(() => client.createIngress(IngressInput.WHIP_INPUT, options));
  await logLiveKitAudit("ingress.whip.created", input.meetingId, input.userId, {
    ingressId: info.ingressId,
    roomName: input.roomName,
  });
  return info;
}

export async function deleteIngressStream(
  ingressId: string,
  meetingId: string,
  userId: string,
) {
  const client = await livekitClients.ingress();
  const info = await withLiveKitRetry(() => client.deleteIngress(ingressId));
  await logLiveKitAudit("ingress.deleted", meetingId, userId, { ingressId });
  return info;
}
