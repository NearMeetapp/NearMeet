import type { MeetingRoomError, MeetingRoomErrorCode } from "@/types/meeting-room.types";

const ERROR_MAP: Record<MeetingRoomErrorCode, Omit<MeetingRoomError, "code">> = {
  NOT_FOUND: {
    title: "Meeting not found",
    message: "This meeting link may be invalid or the meeting was removed.",
  },
  DELETED: {
    title: "Meeting deleted",
    message: "This meeting has been deleted and is no longer available.",
  },
  EXPIRED: {
    title: "Meeting expired",
    message: "This meeting has ended or passed its expiration time.",
  },
  FULL: {
    title: "Meeting is full",
    message: "The maximum number of participants has been reached.",
  },
  ACCESS_DENIED: {
    title: "Access denied",
    message: "You do not have permission to join this meeting.",
  },
  WALLET_REQUIRED: {
    title: "Wallet not connected",
    message: "Connect your NEAR wallet to join this meeting.",
  },
  NETWORK: {
    title: "Network error",
    message: "Unable to reach the meeting server. Check your connection and try again.",
  },
  SERVER: {
    title: "Server error",
    message: "Something went wrong on our end. Please try again shortly.",
  },
  ROOM_CLOSED: {
    title: "Room closed",
    message: "The host has closed this meeting room.",
  },
  PASSWORD_REQUIRED: {
    title: "Password required",
    message: "This meeting is password protected. Join from the join page with your password.",
  },
  UNKNOWN: {
    title: "Unable to join",
    message: "An unexpected error occurred while joining the meeting.",
  },
};

export function createMeetingRoomError(
  code: MeetingRoomErrorCode,
  message?: string,
): MeetingRoomError {
  const base = ERROR_MAP[code];
  return { code, title: base.title, message: message ?? base.message };
}

export function mapErrorToMeetingRoomError(error: unknown): MeetingRoomError {
  const message = error instanceof Error ? error.message : String(error);
  const lower = message.toLowerCase();

  if (lower.includes("not found")) return createMeetingRoomError("NOT_FOUND", message);
  if (lower.includes("deleted")) return createMeetingRoomError("DELETED", message);
  if (lower.includes("expired") || lower.includes("ended")) return createMeetingRoomError("EXPIRED", message);
  if (lower.includes("full") || lower.includes("max participants")) return createMeetingRoomError("FULL", message);
  if (lower.includes("wallet")) return createMeetingRoomError("WALLET_REQUIRED", message);
  if (lower.includes("password")) return createMeetingRoomError("PASSWORD_REQUIRED", message);
  if (lower.includes("denied") || lower.includes("permission")) return createMeetingRoomError("ACCESS_DENIED", message);
  if (lower.includes("closed")) return createMeetingRoomError("ROOM_CLOSED", message);
  if (lower.includes("network") || lower.includes("fetch") || lower.includes("econnrefused")) {
    return createMeetingRoomError(
      "NETWORK",
      "Cannot reach LiveKit. Add LiveKit Cloud credentials in Vercel (LIVEKIT_API_KEY, LIVEKIT_API_SECRET, LIVEKIT_URL, NEXT_PUBLIC_LIVEKIT_URL).",
    );
  }
  if (lower.includes("livekit") || lower.includes("startsWith")) {
    return createMeetingRoomError(
      "SERVER",
      "LiveKit is not configured. Set up LiveKit Cloud at cloud.livekit.io and add credentials to Vercel environment variables.",
    );
  }

  return createMeetingRoomError("UNKNOWN", message);
}
