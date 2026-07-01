import "server-only";

import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db";
import { withTransaction, updateWithVersion } from "@/lib/db/transactions";
import { logMeetingActivity, logMeetingAudit } from "@/lib/meetings/audit";
import {
  mapMeetingToDetail,
  mapRecurrenceToPrisma,
  mapVisibilityToPrisma,
  parseMeetingMetadata,
  resolveInitialStatus,
  resolveMeetingType,
} from "@/lib/meetings/meeting-mapper";
import type {
  BulkMeetingAction,
  CreateMeetingInput,
  MeetingDetail,
  MeetingListFilter,
  MeetingMetadata,
  UpdateMeetingInput,
} from "@/types/meeting.types";
import { generateMeetingCode, isValidMeetingCode, normalizeMeetingCode } from "@/utils/meeting-code";
import { hashMeetingPassword, verifyMeetingPassword } from "@/utils/meeting-password";
import { buildMeetingUrl } from "@/utils/meeting-url";

const meetingInclude = {
  settings: true,
  scheduledMeeting: true,
  recurringMeeting: true,
  hosts: {
    include: {
      user: {
        include: {
          profile: true,
          wallets: { where: { deletedAt: null } },
        },
      },
    },
  },
  _count: { select: { participants: true, recordings: true } },
  favorites: true,
  analytics: true,
  onChainMeeting: { include: { wallet: true } },
} satisfies Prisma.MeetingInclude;

async function generateUniqueCode(): Promise<string> {
  for (let i = 0; i < 10; i++) {
    const code = generateMeetingCode();
    const existing = await prisma.meeting.findFirst({ where: { code, deletedAt: null } });
    if (!existing) return code;
  }
  throw new Error("Failed to generate unique meeting code");
}

function buildMetadata(input: CreateMeetingInput): MeetingMetadata {
  return {
    category: input.category,
    tags: input.tags,
    language: input.language ?? "en",
    theme: input.theme,
    imageUrl: input.imageUrl || undefined,
    vanitySlug: input.vanitySlug || undefined,
    templateId: input.templateId,
    visibilityMode: input.visibilityMode,
    isPersonalRoom: input.type === "personal",
    inviteOnly: input.visibilityMode === "INVITE_ONLY",
    walletOnly: input.visibilityMode === "WALLET_ONLY",
    tokenGated: input.visibilityMode === "TOKEN_GATED",
    hostApproval: input.security?.hostApproval,
    blockAnonymous: input.security?.blockAnonymous,
    maxAttempts: input.security?.maxAttempts,
    autoLock: input.security?.autoLock,
    autoEnd: input.security?.autoEnd,
    hostOnlyRecording: input.permissions?.hostOnlyRecording,
    moderatorControls: input.permissions?.moderatorControls,
    allowAiSummary: input.permissions?.allowAiSummary,
    allowAiTranscript: input.permissions?.allowAiTranscript,
    allowFileSharing: input.permissions?.allowFileSharing,
    allowRename: input.permissions?.allowRename,
  };
}

function buildSettingsData(input: CreateMeetingInput) {
  const p = input.permissions ?? {};
  const s = input.security ?? {};
  return {
    lobbyEnabled: s.lobbyEnabled ?? true,
    waitingRoom: s.waitingRoom ?? true,
    recordingEnabled: p.allowRecording ?? false,
    chatEnabled: p.allowChat ?? true,
    screenShareEnabled: p.allowScreenShare ?? true,
    reactionsEnabled: p.allowEmojiReactions ?? true,
    raiseHandEnabled: p.allowRaiseHand ?? true,
    muteOnEntry: p.muteOnEntry ?? false,
    cameraOffOnEntry: p.cameraOffOnEntry ?? false,
    allowGuests: p.allowGuests ?? true,
    e2eEncrypted: false,
  };
}

export const meetingService = {
  async create(userId: string, input: CreateMeetingInput): Promise<MeetingDetail> {
    const code = await generateUniqueCode();
    const status = resolveInitialStatus(input.type, input.saveAsDraft);
    const type = resolveMeetingType(input.type);
    const visibility = mapVisibilityToPrisma(input.visibilityMode ?? "PUBLIC");
    const passwordHash =
      input.password && input.password.length > 0
        ? await hashMeetingPassword(input.password)
        : null;
    const metadata = buildMetadata(input);
    const scheduledAt =
      input.scheduledAt instanceof Date
        ? input.scheduledAt
        : input.scheduledAt
          ? new Date(input.scheduledAt)
          : input.type === "instant" || input.type === "personal"
            ? new Date()
            : null;

    const meeting = await withTransaction(async (tx) => {
      const created = await tx.meeting.create({
        data: {
          code,
          creatorId: userId,
          workspaceId: input.workspaceId,
          name: input.name,
          description: input.description,
          type,
          status,
          visibility,
          password: passwordHash,
          maxParticipants: input.maxParticipants ?? 50,
          scheduledAt,
          expiresAt: input.expiresAt
            ? input.expiresAt instanceof Date
              ? input.expiresAt
              : new Date(input.expiresAt)
            : undefined,
          metadata: metadata as Prisma.InputJsonValue,
          settings: { create: buildSettingsData(input) },
          hosts: { create: { userId, role: "HOST" } },
          analytics: { create: {} },
        },
        include: meetingInclude,
      });

      if (scheduledAt && (type === "SCHEDULED" || type === "RECURRING")) {
        await tx.scheduledMeeting.create({
          data: {
            meetingId: created.id,
            scheduledAt,
            timezone: input.timezone ?? "UTC",
            durationMin: input.durationMin ?? 60,
          },
        });
      }

      if (type === "RECURRING" && input.recurrence) {
        await tx.recurringMeeting.create({
          data: {
            meetingId: created.id,
            pattern: mapRecurrenceToPrisma(input.recurrence),
            interval: input.recurrenceInterval ?? 1,
            daysOfWeek: input.daysOfWeek ?? [],
            endDate: input.recurrenceEndDate
              ? input.recurrenceEndDate instanceof Date
                ? input.recurrenceEndDate
                : new Date(input.recurrenceEndDate)
              : undefined,
            occurrences: input.recurrenceOccurrences,
          },
        });
      }

      if (input.reminderMinutes?.length) {
        const base = scheduledAt ?? new Date();
        for (const mins of input.reminderMinutes) {
          await tx.meetingReminder.create({
            data: {
              meetingId: created.id,
              remindAt: new Date(base.getTime() - mins * 60 * 1000),
              channel: input.emailReminder ? "email" : "push",
            },
          });
        }
      }

      return tx.meeting.findUniqueOrThrow({
        where: { id: created.id },
        include: meetingInclude,
      });
    });

    await logMeetingActivity(userId, meeting.id, "meeting_created", `Created meeting ${input.name}`);

    await logMeetingAudit(userId, "CREATE", meeting.id, undefined, { name: input.name, code });

    return mapMeetingToDetail(meeting, userId);
  },

  async update(userId: string, meetingId: string, input: UpdateMeetingInput): Promise<MeetingDetail> {
    const existing = await prisma.meeting.findFirst({
      where: { id: meetingId, creatorId: userId, deletedAt: null },
      include: meetingInclude,
    });
    if (!existing) throw new Error("Meeting not found");

    if (input.version !== undefined && input.version !== existing.version) {
      throw new Error("Meeting was modified by another session. Please refresh.");
    }

    const currentMeta = parseMeetingMetadata(existing.metadata);
    const metadata = input.name
      ? { ...currentMeta, ...buildMetadata(input as CreateMeetingInput) }
      : currentMeta;

    let password = existing.password;
    if (input.password !== undefined) {
      password =
        input.password && input.password.length > 0
          ? await hashMeetingPassword(input.password)
          : null;
    }

    await withTransaction(async (tx) => {
      await updateWithVersion(tx.meeting, meetingId, existing.version, {
        name: input.name,
        description: input.description,
        visibility: input.visibilityMode
          ? mapVisibilityToPrisma(input.visibilityMode)
          : undefined,
        password,
        maxParticipants: input.maxParticipants,
        scheduledAt: input.scheduledAt
          ? input.scheduledAt instanceof Date
            ? input.scheduledAt
            : new Date(input.scheduledAt)
          : undefined,
        expiresAt: input.expiresAt
          ? input.expiresAt instanceof Date
            ? input.expiresAt
            : new Date(input.expiresAt)
          : undefined,
        metadata: metadata as Prisma.InputJsonValue,
        ...(input.saveAsDraft === false && existing.status === "DRAFT"
          ? { status: resolveInitialStatus(input.type ?? "instant", false) }
          : {}),
      });

      if (input.permissions || input.security) {
        await tx.meetingSettings.updateMany({
          where: { meetingId },
          data: buildSettingsData(input as CreateMeetingInput),
        });
      }

      if (input.scheduledAt || input.durationMin || input.timezone) {
        await tx.scheduledMeeting.upsert({
          where: { meetingId },
          create: {
            meetingId,
            scheduledAt: input.scheduledAt
              ? input.scheduledAt instanceof Date
                ? input.scheduledAt
                : new Date(input.scheduledAt)
              : new Date(),
            timezone: input.timezone ?? "UTC",
            durationMin: input.durationMin ?? 60,
          },
          update: {
            scheduledAt: input.scheduledAt
              ? input.scheduledAt instanceof Date
                ? input.scheduledAt
                : new Date(input.scheduledAt)
              : undefined,
            timezone: input.timezone,
            durationMin: input.durationMin,
          },
        });
      }
    });

    await logMeetingAudit(userId, "UPDATE", meetingId);

    const updated = await prisma.meeting.findUniqueOrThrow({
      where: { id: meetingId },
      include: meetingInclude,
    });
    return mapMeetingToDetail(updated, userId);
  },

  async findById(userId: string, meetingId: string): Promise<MeetingDetail | null> {
    const meeting = await prisma.meeting.findFirst({
      where: {
        id: meetingId,
        deletedAt: null,
        OR: [{ creatorId: userId }, { hosts: { some: { userId } } }],
      },
      include: meetingInclude,
    });
    return meeting ? mapMeetingToDetail(meeting, userId) : null;
  },

  async findByCode(code: string, userId?: string): Promise<MeetingDetail | null> {
    const normalized = normalizeMeetingCode(code);
    if (!isValidMeetingCode(normalized)) return null;

    const meeting = await prisma.meeting.findFirst({
      where: { code: normalized, deletedAt: null },
      include: meetingInclude,
    });
    return meeting ? mapMeetingToDetail(meeting, userId) : null;
  },

  async findByVanitySlug(slug: string, userId?: string): Promise<MeetingDetail | null> {
    const meeting = await prisma.meeting.findFirst({
      where: {
        deletedAt: null,
        metadata: { path: ["vanitySlug"], equals: slug },
      },
      include: meetingInclude,
    });
    return meeting ? mapMeetingToDetail(meeting, userId) : null;
  },

  async list(userId: string, filter: MeetingListFilter = "all"): Promise<MeetingDetail[]> {
    const now = new Date();
    let where: Prisma.MeetingWhereInput = {
      creatorId: userId,
      deletedAt: null,
    };

    switch (filter) {
      case "upcoming":
        where = {
          ...where,
          status: { in: ["SCHEDULED", "WAITING", "DRAFT"] },
          OR: [{ scheduledAt: { gte: now } }, { scheduledAt: null, status: "WAITING" }],
        };
        break;
      case "live":
        where = { ...where, status: "ACTIVE" };
        break;
      case "past":
      case "completed":
        where = { ...where, status: { in: ["ENDED"] } };
        break;
      case "draft":
        where = { ...where, status: "DRAFT" };
        break;
      case "cancelled":
        where = { ...where, status: "CANCELLED" };
        break;
      case "archived":
        where = { ...where, status: "ARCHIVED" };
        break;
      case "favorites":
        where = {
          ...where,
          favorites: { some: { userId } },
        };
        break;
      case "pinned":
        where = {
          ...where,
          favorites: { some: { userId, isPinned: true } },
        };
        break;
    }

    const meetings = await prisma.meeting.findMany({
      where,
      include: meetingInclude,
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return meetings.map((m) => mapMeetingToDetail(m, userId));
  },

  async duplicate(userId: string, meetingId: string): Promise<MeetingDetail> {
    const source = await this.findById(userId, meetingId);
    if (!source) throw new Error("Meeting not found");

    return this.create(userId, {
      name: `${source.name} (Copy)`,
      description: source.description ?? undefined,
      type:
        source.type === "RECURRING"
          ? "recurring"
          : source.type === "SCHEDULED"
            ? "scheduled"
            : "instant",
      visibilityMode: source.visibilityMode,
      maxParticipants: source.maxParticipants,
      category: source.metadata.category,
      tags: source.metadata.tags,
      language: source.metadata.language,
      timezone: source.schedule?.timezone ?? "UTC",
      durationMin: source.schedule?.durationMin ?? 60,
      permissions: source.settings,
      security: source.settings,
    });
  },

  async cancel(userId: string, meetingId: string): Promise<MeetingDetail> {
    const result = await this.setStatus(userId, meetingId, "CANCELLED", "cancel");
    try {
      const { invitationService } = await import("@/services/invitation.service");
      const { emailService } = await import("@/services/email.service");
      const { reminderService } = await import("@/services/reminder.service");
      const invitations = await invitationService.listByMeeting(meetingId, userId);
      for (const inv of invitations) {
        if (inv.email) await emailService.sendMeetingCancellation(userId, result, inv.email);
      }
      await reminderService.cancelReminders(meetingId);
    } catch {
      /* non-blocking email on cancel */
    }
    return result;
  },

  async archive(userId: string, meetingId: string): Promise<MeetingDetail> {
    return this.setStatus(userId, meetingId, "ARCHIVED", "archive");
  },

  async restore(userId: string, meetingId: string): Promise<MeetingDetail> {
    const meeting = await prisma.meeting.findFirst({
      where: { id: meetingId, creatorId: userId, deletedAt: null },
    });
    if (!meeting) throw new Error("Meeting not found");

    const status = meeting.scheduledAt ? "SCHEDULED" : "WAITING";
    return this.setStatus(userId, meetingId, status, "restore");
  },

  async softDelete(userId: string, meetingId: string): Promise<void> {
    const meeting = await prisma.meeting.findFirst({
      where: { id: meetingId, creatorId: userId, deletedAt: null },
    });
    if (!meeting) throw new Error("Meeting not found");

    await prisma.meeting.update({
      where: { id: meetingId },
      data: { deletedAt: new Date(), status: "CANCELLED" },
    });
    await logMeetingAudit(userId, "DELETE", meetingId);
  },

  async bulkAction(userId: string, input: BulkMeetingAction): Promise<number> {
    let count = 0;
    for (const id of input.meetingIds) {
      try {
        if (input.action === "delete") await this.softDelete(userId, id);
        else if (input.action === "archive") await this.archive(userId, id);
        else if (input.action === "restore") await this.restore(userId, id);
        else if (input.action === "cancel") await this.cancel(userId, id);
        count++;
      } catch {
        /* skip unauthorized or missing */
      }
    }
    return count;
  },

  async publishDraft(userId: string, meetingId: string): Promise<MeetingDetail> {
    const meeting = await prisma.meeting.findFirst({
      where: { id: meetingId, creatorId: userId, status: "DRAFT", deletedAt: null },
    });
    if (!meeting) throw new Error("Draft not found");

    const status = meeting.type === "INSTANT" ? "WAITING" : "SCHEDULED";
    return this.setStatus(userId, meetingId, status, "publish_draft");
  },

  async toggleFavorite(userId: string, meetingId: string): Promise<boolean> {
    const existing = await prisma.meetingFavorite.findUnique({
      where: { userId_meetingId: { userId, meetingId } },
    });
    if (existing) {
      await prisma.meetingFavorite.delete({ where: { id: existing.id } });
      return false;
    }
    await prisma.meetingFavorite.create({ data: { userId, meetingId } });
    return true;
  },

  async togglePin(userId: string, meetingId: string): Promise<boolean> {
    const existing = await prisma.meetingFavorite.findUnique({
      where: { userId_meetingId: { userId, meetingId } },
    });
    if (existing) {
      const updated = await prisma.meetingFavorite.update({
        where: { id: existing.id },
        data: { isPinned: !existing.isPinned },
      });
      return updated.isPinned;
    }
    const created = await prisma.meetingFavorite.create({
      data: { userId, meetingId, isPinned: true },
    });
    return created.isPinned;
  },

  async validateJoin(
    userId: string,
    code: string,
    password?: string,
  ): Promise<{ meeting: MeetingDetail; requiresLobby: boolean }> {
    const meeting = await this.findByCode(code);
    if (!meeting) throw new Error("Meeting not found");
    if (meeting.status === "CANCELLED" || meeting.status === "ARCHIVED" || meeting.status === "ENDED") {
      throw new Error("This meeting is no longer available");
    }
    if (meeting.expiresAt && new Date(meeting.expiresAt) < new Date()) {
      throw new Error("This meeting has expired");
    }
    if (meeting.passwordProtected) {
      const raw = await prisma.meeting.findFirst({
        where: { code: normalizeMeetingCode(code) },
        select: { password: true },
      });
      if (!raw?.password) throw new Error("Invalid meeting configuration");
      const valid = password ? await verifyMeetingPassword(password, raw.password) : false;
      if (!valid) throw new Error("Invalid password");
    }
    if (meeting.visibilityMode === "WALLET_ONLY" && !userId) {
      throw new Error("Wallet authentication required");
    }

    await logMeetingActivity(userId, meeting.id, "meeting_joined", "User validated join");

    return {
      meeting,
      requiresLobby: meeting.settings.lobbyEnabled || meeting.settings.waitingRoom,
    };
  },

  async setIcsUrl(meetingId: string, icsUrl: string): Promise<void> {
    await prisma.scheduledMeeting.updateMany({
      where: { meetingId },
      data: { icsUrl },
    });
  },

  async setStatus(
    userId: string,
    meetingId: string,
    status: "CANCELLED" | "ARCHIVED" | "SCHEDULED" | "WAITING" | "ACTIVE" | "ENDED",
    action: string,
  ): Promise<MeetingDetail> {
    const meeting = await prisma.meeting.findFirst({
      where: { id: meetingId, creatorId: userId, deletedAt: null },
    });
    if (!meeting) throw new Error("Meeting not found");

    await prisma.meeting.update({
      where: { id: meetingId },
      data: { status, version: { increment: 1 } },
    });
    await logMeetingActivity(userId, meetingId, action, `Meeting ${action}`);
    await logMeetingAudit(userId, "UPDATE", meetingId, { status: meeting.status }, { status });

    const updated = await prisma.meeting.findUniqueOrThrow({
      where: { id: meetingId },
      include: meetingInclude,
    });
    return mapMeetingToDetail(updated, userId);
  },

  buildMeetingUrl,
};
