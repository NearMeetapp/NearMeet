export type SidebarTab = "participants" | "chat" | "activity" | "files" | "ai";

export type ChatMessageStatus = "sending" | "sent" | "delivered" | "failed";

export interface ChatMessage {
  id: string;
  meetingId: string;
  senderIdentity: string;
  senderName: string;
  senderWallet?: string;
  body: string;
  sentAt: string;
  editedAt?: string;
  status: ChatMessageStatus;
  mentions?: string[];
  replyToId?: string;
  reactions?: Record<string, string[]>;
  pinned?: boolean;
}

export interface TypingUser {
  identity: string;
  name: string;
  startedAt: string;
}

export type PresenceStatus =
  | "online"
  | "offline"
  | "speaking"
  | "muted"
  | "camera_on"
  | "camera_off"
  | "sharing"
  | "idle"
  | "away"
  | "reconnecting"
  | "poor_connection";

export interface ParticipantPresence {
  identity: string;
  status: PresenceStatus;
  updatedAt: string;
}

export type ActivityEventType =
  | "participant_joined"
  | "participant_left"
  | "camera_enabled"
  | "camera_disabled"
  | "mic_enabled"
  | "mic_disabled"
  | "screen_share_started"
  | "screen_share_stopped"
  | "host_promoted"
  | "moderator_promoted"
  | "raised_hand"
  | "reaction"
  | "room_locked"
  | "room_unlocked"
  | "waiting_room_request"
  | "participant_admitted"
  | "participant_removed";

export interface ActivityEvent {
  id: string;
  type: ActivityEventType;
  meetingId: string;
  actorIdentity?: string;
  actorName?: string;
  targetIdentity?: string;
  targetName?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface WaitingRoomEntry {
  identity: string;
  displayName: string;
  walletAddress?: string;
  joinedAt: string;
  message?: string;
}

export interface RaisedHandEntry {
  identity: string;
  displayName: string;
  raisedAt: string;
}

export type ReactionEmoji = "👍" | "❤️" | "👏" | "😂" | "🎉" | "🔥" | "👋" | "🙌";

export interface FloatingReaction {
  id: string;
  emoji: ReactionEmoji;
  senderIdentity: string;
  senderName: string;
  createdAt: string;
}

export type ModerationActionType =
  | "mute"
  | "mute_all"
  | "remove"
  | "promote"
  | "demote"
  | "transfer_host"
  | "disable_camera"
  | "disable_all_cameras"
  | "lock_room"
  | "unlock_room"
  | "enable_waiting_room"
  | "disable_waiting_room"
  | "admit"
  | "reject";

export interface ModerationAuditEntry {
  id: string;
  action: ModerationActionType;
  actorIdentity: string;
  targetIdentity?: string;
  createdAt: string;
  success: boolean;
}

export type MeetingNotificationType =
  | "participant_joined"
  | "participant_left"
  | "raised_hand"
  | "waiting_room"
  | "host_action"
  | "moderator_action"
  | "room_locked"
  | "connection_restored";

export interface MeetingLiveNotification {
  id: string;
  type: MeetingNotificationType;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export type ParticipantPanelRole = "host" | "moderator" | "participant" | "guest" | "viewer";

export interface ParticipantPanelEntry {
  identity: string;
  displayName: string;
  walletAddress?: string;
  role: ParticipantPanelRole;
  joinedAt?: string;
  isSpeaking: boolean;
  isMuted: boolean;
  isCameraOff: boolean;
  isScreenSharing: boolean;
  isHandRaised: boolean;
  isPinned: boolean;
  connectionQuality: "excellent" | "good" | "fair" | "poor" | "lost" | "unknown";
  isLocal: boolean;
  isInWaitingRoom: boolean;
}
