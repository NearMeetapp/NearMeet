import { createHash } from "crypto";

export interface MeetingHashInput {
  meetingId: string;
  code: string;
  name: string;
  workspaceId?: string | null;
  scheduledAt?: string | null;
  visibility: string;
  version: number;
}

/** Deterministic SHA-256 hash of immutable meeting metadata for on-chain storage. */
export function computeMeetingMetadataHash(input: MeetingHashInput): string {
  const canonical = JSON.stringify({
    meetingId: input.meetingId,
    code: input.code,
    name: input.name,
    workspaceId: input.workspaceId ?? null,
    scheduledAt: input.scheduledAt ?? null,
    visibility: input.visibility,
    version: input.version,
  });
  return createHash("sha256").update(canonical).digest("hex");
}

export function computeAttendanceVerificationHash(
  meetingId: string,
  participantWallet: string,
  joinTime: number,
): string {
  const payload = `${meetingId}:${participantWallet}:${joinTime}`;
  return createHash("sha256").update(payload).digest("hex");
}
