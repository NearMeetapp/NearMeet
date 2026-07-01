import "server-only";

import type {
  Meeting,
  MeetingSettings,
  RecurringMeeting,
  ScheduledMeeting,
  MeetingFavorite,
} from "@prisma/client";

import type {
  MeetingDetail,
  MeetingMetadata,
  MeetingPermissionSettings,
  MeetingScheduleSettings,
  MeetingSecuritySettings,
  MeetingVisibilityMode,
} from "@/types/meeting.types";
import type { OnChainMeetingDetail } from "@/types/near.types";
import {
  buildContractExplorerUrl,
  buildTransactionExplorerUrl,
} from "@/utils/near/explorer";
import {
  buildMeetingUrl,
  buildPersonalMeetingUrl,
  buildVanityMeetingUrl,
} from "@/utils/meeting-url";

type MeetingWithRelations = Meeting & {
  settings: MeetingSettings | null;
  scheduledMeeting: ScheduledMeeting | null;
  recurringMeeting: RecurringMeeting | null;
  hosts: Array<{
    user: {
      profile: { displayName: string | null } | null;
      wallets: Array<{ address: string; isPrimary: boolean }>;
    };
  }>;
  _count?: { participants: number; recordings: number };
  favorites?: MeetingFavorite[];
  analytics?: { totalDurationSecs: number } | null;
  onChainMeeting?: {
    id: string;
    meetingId: string;
    network: "TESTNET" | "MAINNET";
    contractId: string;
    meetingHash: string;
    transactionHash: string | null;
    blockHeight: bigint | null;
    verificationStatus: "PENDING" | "SUBMITTED" | "CONFIRMED" | "FAILED";
    verifiedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    wallet: { address: string };
  } | null;
};

export function parseMeetingMetadata(raw: unknown): MeetingMetadata {
  if (!raw || typeof raw !== "object") return {};
  return raw as MeetingMetadata;
}

export function resolveVisibilityMode(
  meeting: Meeting,
  metadata: MeetingMetadata,
): MeetingVisibilityMode {
  if (metadata.visibilityMode) return metadata.visibilityMode;
  if (metadata.inviteOnly) return "INVITE_ONLY";
  if (metadata.walletOnly) return "WALLET_ONLY";
  if (metadata.tokenGated) return "TOKEN_GATED";
  if (meeting.password) return "PASSWORD";
  return meeting.visibility as MeetingVisibilityMode;
}

function mapSettings(
  settings: MeetingSettings | null,
  metadata: MeetingMetadata,
): MeetingPermissionSettings & MeetingSecuritySettings {
  return {
    lobbyEnabled: settings?.lobbyEnabled ?? true,
    waitingRoom: settings?.waitingRoom ?? true,
    hostApproval: metadata.hostApproval ?? false,
    blockAnonymous: metadata.blockAnonymous ?? false,
    maxAttempts: metadata.maxAttempts ?? 3,
    autoLock: metadata.autoLock ?? false,
    autoEnd: metadata.autoEnd ?? false,
    expireMeeting: !!metadata.autoEnd,
    expiresAt: null,
    allowChat: settings?.chatEnabled ?? true,
    allowScreenShare: settings?.screenShareEnabled ?? true,
    allowCamera: !(settings?.cameraOffOnEntry ?? false),
    allowMicrophone: !(settings?.muteOnEntry ?? false),
    allowRecording: settings?.recordingEnabled ?? false,
    allowAiSummary: metadata.allowAiSummary ?? true,
    allowAiTranscript: metadata.allowAiTranscript ?? true,
    allowFileSharing: metadata.allowFileSharing ?? true,
    allowRename: metadata.allowRename ?? true,
    allowEmojiReactions: settings?.reactionsEnabled ?? true,
    allowRaiseHand: settings?.raiseHandEnabled ?? true,
    hostOnlyRecording: metadata.hostOnlyRecording ?? false,
    moderatorControls: metadata.moderatorControls ?? true,
    muteOnEntry: settings?.muteOnEntry ?? false,
    cameraOffOnEntry: settings?.cameraOffOnEntry ?? false,
    allowGuests: settings?.allowGuests ?? true,
  };
}

function mapSchedule(
  scheduled: ScheduledMeeting | null,
  recurring: RecurringMeeting | null,
): MeetingScheduleSettings | null {
  if (!scheduled) return null;
  return {
    scheduledAt: scheduled.scheduledAt.toISOString(),
    timezone: scheduled.timezone,
    durationMin: scheduled.durationMin,
    recurrence: recurring?.pattern ?? null,
    recurrenceInterval: recurring?.interval,
    daysOfWeek: recurring?.daysOfWeek,
    recurrenceEndDate: recurring?.endDate?.toISOString() ?? null,
    recurrenceOccurrences: recurring?.occurrences ?? null,
    reminderMinutes: [],
    emailReminder: true,
    pushReminder: true,
  };
}

function mapOnChain(record: NonNullable<MeetingWithRelations["onChainMeeting"]>): OnChainMeetingDetail {
  const network = record.network === "MAINNET" ? "mainnet" : "testnet";
  return {
    id: record.id,
    meetingId: record.meetingId,
    network,
    contractId: record.contractId,
    meetingHash: record.meetingHash,
    transactionHash: record.transactionHash,
    blockHeight: record.blockHeight?.toString() ?? null,
    verificationStatus: record.verificationStatus,
    verifiedAt: record.verifiedAt?.toISOString() ?? null,
    ownerWallet: record.wallet.address,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
    explorerTxUrl: record.transactionHash
      ? buildTransactionExplorerUrl(network, record.transactionHash)
      : null,
    explorerContractUrl: buildContractExplorerUrl(network, record.contractId),
    isVerified: record.verificationStatus === "CONFIRMED",
  };
}

export function mapMeetingToDetail(
  meeting: MeetingWithRelations,
  userId?: string,
): MeetingDetail {
  const metadata = parseMeetingMetadata(meeting.metadata);
  const host = meeting.hosts[0]?.user;
  const hostWallet =
    host?.wallets.find((w) => w.isPrimary)?.address ?? host?.wallets[0]?.address ?? "";
  const favorite = userId
    ? meeting.favorites?.find((f) => f.userId === userId)
    : undefined;

  return {
    id: meeting.id,
    code: meeting.code,
    name: meeting.name,
    description: meeting.description,
    type: meeting.type,
    status: meeting.status,
    visibility: meeting.visibility,
    visibilityMode: resolveVisibilityMode(meeting, metadata),
    passwordProtected: !!meeting.password,
    maxParticipants: meeting.maxParticipants,
    scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
    startedAt: meeting.startedAt?.toISOString() ?? null,
    endedAt: meeting.endedAt?.toISOString() ?? null,
    expiresAt: meeting.expiresAt?.toISOString() ?? null,
    version: meeting.version,
    createdAt: meeting.createdAt.toISOString(),
    updatedAt: meeting.updatedAt.toISOString(),
    creatorId: meeting.creatorId,
    workspaceId: meeting.workspaceId,
    hostWallet,
    hostName: host?.profile?.displayName ?? null,
    meetingUrl: buildMeetingUrl(meeting.code),
    personalLink: metadata.isPersonalRoom ? buildPersonalMeetingUrl(hostWallet) : null,
    vanityUrl: metadata.vanitySlug ? buildVanityMeetingUrl(metadata.vanitySlug) : null,
    metadata,
    settings: mapSettings(meeting.settings, metadata),
    schedule: mapSchedule(meeting.scheduledMeeting, meeting.recurringMeeting),
    participantCount: meeting._count?.participants ?? 0,
    hasRecording: (meeting._count?.recordings ?? 0) > 0,
    isFavorite: !!favorite,
    isPinned: favorite?.isPinned ?? false,
    icsUrl: meeting.scheduledMeeting?.icsUrl ?? null,
    durationSecs: meeting.analytics?.totalDurationSecs ?? null,
    onChain: meeting.onChainMeeting ? mapOnChain(meeting.onChainMeeting) : null,
  };
}

export function mapRecurrenceToPrisma(
  recurrence?: string,
): "DAILY" | "WEEKLY" | "BIWEEKLY" | "MONTHLY" | "CUSTOM" {
  const map: Record<string, "DAILY" | "WEEKLY" | "BIWEEKLY" | "MONTHLY" | "CUSTOM"> = {
    daily: "DAILY",
    weekly: "WEEKLY",
    biweekly: "BIWEEKLY",
    monthly: "MONTHLY",
    custom: "CUSTOM",
  };
  return map[recurrence ?? "weekly"] ?? "WEEKLY";
}

export function mapVisibilityToPrisma(
  mode: MeetingVisibilityMode,
): "PUBLIC" | "PRIVATE" | "WORKSPACE" {
  if (mode === "WORKSPACE") return "WORKSPACE";
  if (mode === "PUBLIC") return "PUBLIC";
  return "PRIVATE";
}

export function resolveInitialStatus(
  type: string,
  saveAsDraft?: boolean,
): "DRAFT" | "SCHEDULED" | "WAITING" | "ACTIVE" {
  if (saveAsDraft || type === "draft") return "DRAFT";
  if (type === "instant" || type === "personal") return "WAITING";
  return "SCHEDULED";
}

export function resolveMeetingType(
  type: string,
): "INSTANT" | "SCHEDULED" | "RECURRING" {
  if (type === "recurring") return "RECURRING";
  if (type === "scheduled") return "SCHEDULED";
  return "INSTANT";
}
