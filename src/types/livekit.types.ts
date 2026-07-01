export type LiveKitParticipantRole =
  | "HOST"
  | "MODERATOR"
  | "PARTICIPANT"
  | "VIEWER"
  | "GUEST";

export type LiveKitConnectionQuality =
  | "excellent"
  | "good"
  | "poor"
  | "unknown"
  | "lost";

export type LiveKitPresenceState =
  | "joined"
  | "left"
  | "speaking"
  | "muted"
  | "camera_on"
  | "camera_off"
  | "screen_share"
  | "reconnecting";

export interface LiveKitRoomMetadata {
  meetingId: string;
  hostWallet: string;
  workspaceId?: string | null;
  meetingType: string;
  visibility: string;
  createdBy: string;
  locked?: boolean;
  waitingRoomEnabled?: boolean;
  expiresAt?: string | null;
}

export interface LiveKitParticipantMetadata {
  meetingId: string;
  userId: string;
  walletAddress: string;
  workspaceId?: string | null;
  role: LiveKitParticipantRole;
  displayName?: string;
}

export interface LiveKitTokenOptions {
  roomName: string;
  identity: string;
  name: string;
  role: LiveKitParticipantRole;
  meetingId: string;
  walletAddress: string;
  workspaceId?: string | null;
  ttl?: string | number;
  hidden?: boolean;
  waitingRoom?: boolean;
}

export interface LiveKitTokenResult {
  token: string;
  roomName: string;
  serverUrl: string;
  identity: string;
  role: LiveKitParticipantRole;
  expiresAt: string;
}

export interface LiveKitTokenRequest {
  meetingId: string;
  role?: LiveKitParticipantRole;
  displayName?: string;
}

export interface LiveKitTokenResponse {
  token: string;
  roomName: string;
  serverUrl: string;
  identity: string;
  role: LiveKitParticipantRole;
}

export interface LiveKitRoomConfig {
  roomName: string;
  maxParticipants: number;
  emptyTimeout: number;
  departureTimeout?: number;
  metadata?: LiveKitRoomMetadata;
}

export interface LiveKitRoomInfo {
  sid: string;
  name: string;
  numParticipants: number;
  maxParticipants: number;
  metadata: LiveKitRoomMetadata | null;
  creationTime: number;
  emptyTimeout: number;
  departureTimeout: number;
  activeRecording: boolean;
  locked: boolean;
}

export interface LiveKitParticipantInfo {
  sid: string;
  identity: string;
  name: string;
  state: string;
  metadata: LiveKitParticipantMetadata | null;
  joinedAt: number;
  isPublisher: boolean;
  permission: LiveKitParticipantPermissions;
  tracks: LiveKitTrackInfo[];
}

export interface LiveKitParticipantPermissions {
  canPublish: boolean;
  canSubscribe: boolean;
  canPublishData: boolean;
  canUpdateMetadata: boolean;
  hidden: boolean;
  recorder: boolean;
  canPublishSources: string[];
}

export interface LiveKitTrackInfo {
  sid: string;
  type: string;
  source: string;
  muted: boolean;
}

export interface LiveKitRecordingInfo {
  id: string;
  meetingId: string;
  egressId: string;
  status: string;
  startedAt: string | null;
  endedAt: string | null;
  storagePath: string | null;
  durationSecs: number | null;
  fileSize: bigint | null;
}

export type LiveKitRecordingMode =
  | "composite"
  | "participant"
  | "track"
  | "audio_only"
  | "video_only"
  | "screen_share";

export interface LiveKitStartRecordingInput {
  meetingId: string;
  mode: LiveKitRecordingMode;
  participantIdentity?: string;
  trackId?: string;
}

export interface LiveKitHealthStatus {
  status: "healthy" | "degraded" | "unavailable";
  livekit: {
    reachable: boolean;
    latencyMs: number | null;
  };
  rooms: {
    active: number;
  };
  participants: {
    active: number;
  };
  recordings: {
    active: number;
  };
  webhooks: {
    configured: boolean;
    lastReceivedAt: string | null;
  };
  checkedAt: string;
}

export interface LiveKitPresenceSnapshot {
  participantId: string;
  identity: string;
  state: LiveKitPresenceState;
  speaking: boolean;
  muted: boolean;
  cameraEnabled: boolean;
  screenSharing: boolean;
  connectionQuality: LiveKitConnectionQuality;
  networkType: string | null;
  durationSecs: number;
  updatedAt: string;
}

export type LiveKitDataChannelTopic =
  | "chat"
  | "emoji"
  | "raise_hand"
  | "typing"
  | "polls"
  | "whiteboard"
  | "presence"
  | "ai"
  | "host_actions"
  | "participant_events"
  | "notifications"
  | "polls_placeholder"
  | "whiteboard_placeholder"
  | "future_ai_placeholder";

export interface LiveKitDataMessage<T = unknown> {
  topic: LiveKitDataChannelTopic;
  type: string;
  payload: T;
  senderIdentity: string;
  meetingId: string;
  sentAt: string;
}

export type MediaDeviceType = "audioinput" | "audiooutput" | "videoinput";

export interface MediaDeviceInfo {
  deviceId: string;
  label: string;
  kind: MediaDeviceType;
}
