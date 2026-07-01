import type {
  InvitationStatus,
  MeetingStatus,
  MeetingType,
  MeetingVisibility,
  RecurrencePattern,
} from "@prisma/client";

import type { OnChainMeetingDetail } from "@/types/near.types";

export type ParticipantRole = "HOST" | "CO_HOST" | "MODERATOR" | "PARTICIPANT" | "VIEWER";
export type ParticipantStatus =
  | "INVITED"
  | "WAITING"
  | "ADMITTED"
  | "JOINED"
  | "RECONNECTING"
  | "LEFT"
  | "REMOVED"
  | "BANNED";

export type { MeetingStatus, MeetingType, MeetingVisibility, InvitationStatus, RecurrencePattern };

export type MeetingVisibilityMode =
  | "PUBLIC"
  | "PRIVATE"
  | "WORKSPACE"
  | "PASSWORD"
  | "INVITE_ONLY"
  | "WALLET_ONLY"
  | "TOKEN_GATED";

export type MeetingListFilter =
  | "all"
  | "upcoming"
  | "live"
  | "past"
  | "draft"
  | "cancelled"
  | "archived"
  | "completed"
  | "favorites"
  | "pinned";

export interface MeetingSecuritySettings {
  password?: string | null;
  lobbyEnabled: boolean;
  waitingRoom: boolean;
  hostApproval: boolean;
  blockAnonymous: boolean;
  maxAttempts: number;
  autoLock: boolean;
  autoEnd: boolean;
  expireMeeting: boolean;
  expiresAt?: Date | string | null;
}

export interface MeetingPermissionSettings {
  allowChat: boolean;
  allowScreenShare: boolean;
  allowCamera: boolean;
  allowMicrophone: boolean;
  allowRecording: boolean;
  allowAiSummary: boolean;
  allowAiTranscript: boolean;
  allowFileSharing: boolean;
  allowRename: boolean;
  allowEmojiReactions: boolean;
  allowRaiseHand: boolean;
  hostOnlyRecording: boolean;
  moderatorControls: boolean;
  muteOnEntry: boolean;
  cameraOffOnEntry: boolean;
  allowGuests: boolean;
}

export interface MeetingScheduleSettings {
  scheduledAt?: string | null;
  timezone: string;
  durationMin: number;
  recurrence?: RecurrencePattern | null;
  recurrenceInterval?: number;
  daysOfWeek?: number[];
  recurrenceEndDate?: string | null;
  recurrenceOccurrences?: number | null;
  reminderMinutes?: number[];
  emailReminder: boolean;
  pushReminder: boolean;
}

export interface MeetingMetadata {
  category?: string;
  tags?: string[];
  language?: string;
  theme?: string;
  imageUrl?: string;
  vanitySlug?: string;
  templateId?: string;
  visibilityMode?: MeetingVisibilityMode;
  isPersonalRoom?: boolean;
  inviteOnly?: boolean;
  walletOnly?: boolean;
  tokenGated?: boolean;
  hostOnlyRecording?: boolean;
  moderatorControls?: boolean;
  allowAiSummary?: boolean;
  allowAiTranscript?: boolean;
  allowFileSharing?: boolean;
  allowRename?: boolean;
  hostApproval?: boolean;
  blockAnonymous?: boolean;
  maxAttempts?: number;
  autoLock?: boolean;
  autoEnd?: boolean;
}

export interface MeetingDetail {
  id: string;
  code: string;
  name: string;
  description: string | null;
  type: MeetingType;
  status: MeetingStatus;
  visibility: MeetingVisibility;
  visibilityMode: MeetingVisibilityMode;
  passwordProtected: boolean;
  maxParticipants: number;
  scheduledAt: string | null;
  startedAt: string | null;
  endedAt: string | null;
  expiresAt: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
  creatorId: string;
  workspaceId: string | null;
  hostWallet: string;
  hostName: string | null;
  meetingUrl: string;
  personalLink: string | null;
  vanityUrl: string | null;
  metadata: MeetingMetadata;
  settings: MeetingPermissionSettings & MeetingSecuritySettings;
  schedule: MeetingScheduleSettings | null;
  participantCount: number;
  hasRecording: boolean;
  isFavorite: boolean;
  isPinned: boolean;
  icsUrl: string | null;
  durationSecs?: number | null;
  onChain?: OnChainMeetingDetail | null;
}

export interface CreateMeetingInput {
  name: string;
  description?: string;
  type: "instant" | "scheduled" | "recurring" | "personal" | "template" | "draft";
  status?: "DRAFT" | "SCHEDULED" | "WAITING";
  category?: string;
  tags?: string[];
  language?: string;
  timezone?: string;
  workspaceId?: string;
  theme?: string;
  imageUrl?: string;
  vanitySlug?: string;
  templateId?: string;
  visibilityMode?: MeetingVisibilityMode;
  password?: string;
  maxParticipants?: number;
  durationMin?: number;
  scheduledAt?: Date | string;
  recurrence?: "daily" | "weekly" | "biweekly" | "monthly" | "custom";
  recurrenceInterval?: number;
  daysOfWeek?: number[];
  recurrenceEndDate?: Date | string;
  recurrenceOccurrences?: number;
  expiresAt?: Date | string;
  reminderMinutes?: number[];
  emailReminder?: boolean;
  pushReminder?: boolean;
  sendCalendarInvite?: boolean;
  security?: Partial<MeetingSecuritySettings>;
  permissions?: Partial<MeetingPermissionSettings>;
  saveAsDraft?: boolean;
}

export interface UpdateMeetingInput extends Partial<CreateMeetingInput> {
  version?: number;
}

export interface JoinMeetingInput {
  code: string;
  password?: string;
}

export interface MeetingInvitation {
  id: string;
  meetingId: string;
  inviterId: string;
  inviteeId: string | null;
  email: string | null;
  walletAddress: string | null;
  status: InvitationStatus;
  token: string;
  message: string | null;
  expiresAt: string | null;
  respondedAt: string | null;
  createdAt: string;
  inviteLink: string;
}

export interface MeetingTemplateRecord {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  icon: string | null;
  durationMin: number;
  maxParticipants: number;
  settings: Record<string, unknown>;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
  isBuiltIn?: boolean;
}

export interface BulkMeetingAction {
  meetingIds: string[];
  action: "delete" | "archive" | "restore" | "cancel";
}
