import "server-only";

import type {
  LiveKitParticipantMetadata,
  LiveKitRoomMetadata,
} from "@/types/livekit.types";

export function buildRoomName(meetingCode: string): string {
  return meetingCode.trim().toUpperCase();
}

export function serializeRoomMetadata(metadata: LiveKitRoomMetadata): string {
  return JSON.stringify(metadata);
}

export function parseRoomMetadata(raw: string | undefined | null): LiveKitRoomMetadata | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as LiveKitRoomMetadata;
  } catch {
    return null;
  }
}

export function serializeParticipantMetadata(metadata: LiveKitParticipantMetadata): string {
  return JSON.stringify(metadata);
}

export function parseParticipantMetadata(
  raw: string | undefined | null,
): LiveKitParticipantMetadata | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as LiveKitParticipantMetadata;
  } catch {
    return null;
  }
}

export function computeTokenExpiry(ttl: string | number): string {
  const ttlMs =
    typeof ttl === "number"
      ? ttl * 1000
      : ttl.endsWith("h")
        ? parseInt(ttl, 10) * 3_600_000
        : ttl.endsWith("m")
          ? parseInt(ttl, 10) * 60_000
          : 7_200_000;
  return new Date(Date.now() + ttlMs).toISOString();
}

export function isLiveKitRetryableError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const message = error.message.toLowerCase();
  return [
    "timeout",
    "econnreset",
    "econnrefused",
    "etimedout",
    "503",
    "502",
    "429",
    "unavailable",
    "connection",
  ].some((pattern) => message.includes(pattern));
}

export async function withLiveKitRetry<T>(
  fn: () => Promise<T>,
  maxAttempts = 4,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt === maxAttempts || !isLiveKitRetryableError(error)) {
        throw error;
      }
      const delay = Math.min(100 * 2 ** (attempt - 1) + Math.random() * 50, 5000);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastError;
}

export function mapEgressStatusToRecordingStatus(
  status: string,
): "PENDING" | "RECORDING" | "PROCESSING" | "COMPLETED" | "FAILED" {
  switch (status) {
    case "EGRESS_ACTIVE":
      return "RECORDING";
    case "EGRESS_COMPLETE":
      return "COMPLETED";
    case "EGRESS_FAILED":
      return "FAILED";
    case "EGRESS_STARTING":
    case "EGRESS_ENDING":
      return "PROCESSING";
    default:
      return "PENDING";
  }
}

export function extractStoragePathFromEgress(result: {
  fileResults?: Array<{ filename?: string; location?: string }>;
  segmentResults?: Array<{ playlistName?: string; livePlaylistName?: string }>;
}): string | null {
  const file = result.fileResults?.[0];
  if (file?.location) return file.location;
  if (file?.filename) return file.filename;
  const segment = result.segmentResults?.[0];
  return segment?.playlistName ?? segment?.livePlaylistName ?? null;
}
