/**
 * Host and participant permission checks.
 * Implementation: Step 7 + Step 11
 */

import type { ParticipantRole } from "@/types/meeting.types";

export function isHost(role: ParticipantRole): boolean {
  return role === "HOST" || role === "CO_HOST";
}

export function canRemoveParticipant(role: ParticipantRole): boolean {
  return role === "HOST";
}

export function canMuteAll(role: ParticipantRole): boolean {
  return role === "HOST" || role === "CO_HOST";
}

export function canStartRecording(role: ParticipantRole): boolean {
  return role === "HOST";
}
