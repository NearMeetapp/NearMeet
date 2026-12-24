import type { Participant } from "livekit-client";

export function participantIsWaiting(participant: Participant): boolean {
  if (participant.isLocal) return false;
  const permissions = participant.permissions;
  if (!permissions) return false;
  return permissions.canPublish === false && permissions.canSubscribe === false;
}
