import type { MeetingDetail } from "@/types/meeting.types";
import type { LiveKitTokenResult } from "@/types/livekit.types";

export type MeetingLoadingStage =
  | "checking_meeting"
  | "checking_wallet"
  | "generating_token"
  | "connecting"
  | "preparing_devices"
  | "joining_room"
  | "connected";

export type MeetingConnectionState =
  | "disconnected"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "signal_reconnecting";

export type MeetingLifecycleState =
  | "initialize"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected"
  | "left"
  | "ended"
  | "expired"
  | "deleted"
  | "room_closed";

export type MeetingLayoutMode = "grid" | "speaker" | "sidebar";

export type MeetingRoomErrorCode =
  | "NOT_FOUND"
  | "DELETED"
  | "EXPIRED"
  | "FULL"
  | "ACCESS_DENIED"
  | "WALLET_REQUIRED"
  | "NETWORK"
  | "SERVER"
  | "ROOM_CLOSED"
  | "PASSWORD_REQUIRED"
  | "UNKNOWN";

export interface MeetingRoomError {
  code: MeetingRoomErrorCode;
  title: string;
  message: string;
}

export interface MeetingRoomContext {
  meeting: MeetingDetail;
  token: LiveKitTokenResult;
  isHost: boolean;
  requiresLobby: boolean;
}

export interface NetworkMetrics {
  latencyMs: number | null;
  packetLoss: number | null;
  jitterMs: number | null;
  bitrateKbps: number | null;
  quality: "excellent" | "good" | "poor" | "unknown" | "lost";
}

export const LOADING_STAGE_LABELS: Record<MeetingLoadingStage, string> = {
  checking_meeting: "Checking meeting…",
  checking_wallet: "Checking wallet…",
  generating_token: "Generating token…",
  connecting: "Connecting…",
  preparing_devices: "Preparing devices…",
  joining_room: "Joining room…",
  connected: "Connected",
};

export const LOADING_STAGE_ORDER: MeetingLoadingStage[] = [
  "checking_meeting",
  "checking_wallet",
  "generating_token",
  "connecting",
  "preparing_devices",
  "joining_room",
  "connected",
];
