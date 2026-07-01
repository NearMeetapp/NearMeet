import "server-only";

import { WebhookReceiver } from "livekit-server-sdk";

import { livekitEnv } from "./config";
import { livekitClients } from "./client";
import { verifyAndProcessWebhook } from "./webhooks";
import { cleanupExpiredLiveKitRooms, closeLiveKitRoom, createLiveKitRoom, deleteLiveKitRoom, endLiveKitRoom, getLiveKitRoom, listLiveKitRooms, lockLiveKitRoom, unlockLiveKitRoom, updateLiveKitRoomMetadata } from "./rooms";
import { generateHostToken, generateLiveKitToken, generateParticipantToken, generateViewerToken } from "./token";
import { listLiveKitParticipants, muteLiveKitParticipant, removeLiveKitParticipant, promoteLiveKitParticipant, demoteLiveKitParticipant, transferLiveKitHost, admitWaitingParticipant } from "./participants";
import { startMeetingRecording, stopMeetingRecording, listMeetingRecordings, syncRecordingFromEgress } from "./recording";
import { listIngressStreams, createRtmpIngress, createWhipIngress } from "./ingress";
import { getMeetingPresenceSnapshots, syncPresenceToDatabase } from "./presence";
import { cacheGet, livekitCacheKeys } from "./cache";
import { withLiveKitRetry } from "./utils";

export const livekitServer = {
  clients: livekitClients,
  createRoom: createLiveKitRoom,
  deleteRoom: deleteLiveKitRoom,
  closeRoom: closeLiveKitRoom,
  endRoom: endLiveKitRoom,
  getRoom: getLiveKitRoom,
  listRooms: listLiveKitRooms,
  updateRoomMetadata: updateLiveKitRoomMetadata,
  lockRoom: lockLiveKitRoom,
  unlockRoom: unlockLiveKitRoom,
  cleanupExpiredRooms: cleanupExpiredLiveKitRooms,
  generateToken: generateLiveKitToken,
  generateHostToken,
  generateParticipantToken,
  generateViewerToken,
  listParticipants: listLiveKitParticipants,
  muteParticipant: muteLiveKitParticipant,
  removeParticipant: removeLiveKitParticipant,
  promoteParticipant: promoteLiveKitParticipant,
  demoteParticipant: demoteLiveKitParticipant,
  transferHost: transferLiveKitHost,
  admitWaitingParticipant,
  startRecording: startMeetingRecording,
  stopRecording: stopMeetingRecording,
  listRecordings: listMeetingRecordings,
  syncRecording: syncRecordingFromEgress,
  listIngress: listIngressStreams,
  createRtmpIngress,
  createWhipIngress,
  getPresence: getMeetingPresenceSnapshots,
  syncPresence: syncPresenceToDatabase,
};

let webhookReceiver: WebhookReceiver | null = null;

function getWebhookReceiver(): WebhookReceiver {
  if (!webhookReceiver) {
    webhookReceiver = new WebhookReceiver(
      livekitEnv.apiKey,
      livekitEnv.webhookSecret,
    );
  }
  return webhookReceiver;
}

export async function processLiveKitWebhook(body: string, authHeader: string | null) {
  const receiver = getWebhookReceiver();
  return verifyAndProcessWebhook(body, authHeader, (payload, header) =>
    receiver.receive(payload, header),
  );
}

export async function checkLiveKitHealth() {
  const started = Date.now();
  let reachable = false;
  let latencyMs: number | null = null;
  let activeRooms = 0;
  let activeParticipants = 0;
  let activeRecordings = 0;

  try {
    const client = await livekitClients.room();
    const rooms = await withLiveKitRetry(() => client.listRooms(), 2);
    reachable = true;
    latencyMs = Date.now() - started;
    activeRooms = rooms.length;
    activeParticipants = rooms.reduce((sum, room) => sum + room.numParticipants, 0);
    activeRecordings = rooms.filter((room) => room.activeRecording).length;
  } catch {
    reachable = false;
  }

  const lastWebhookAt = cacheGet<string>(livekitCacheKeys.webhookLastReceived());

  return {
    status: reachable ? ("healthy" as const) : ("unavailable" as const),
    livekit: { reachable, latencyMs },
    rooms: { active: activeRooms },
    participants: { active: activeParticipants },
    recordings: { active: activeRecordings },
    webhooks: {
      configured: Boolean(livekitEnv.webhookSecret),
      lastReceivedAt: lastWebhookAt,
    },
    checkedAt: new Date().toISOString(),
  };
}

export {
  createLiveKitRoom,
  deleteLiveKitRoom,
  closeLiveKitRoom,
  endLiveKitRoom,
  getLiveKitRoom,
  listLiveKitRooms,
  lockLiveKitRoom,
  unlockLiveKitRoom,
  generateLiveKitToken,
  generateHostToken,
  generateParticipantToken,
  generateViewerToken,
  listLiveKitParticipants,
  muteLiveKitParticipant,
  removeLiveKitParticipant,
  promoteLiveKitParticipant,
  demoteLiveKitParticipant,
  transferLiveKitHost,
  syncPresenceToDatabase,
  startMeetingRecording,
  stopMeetingRecording,
};
