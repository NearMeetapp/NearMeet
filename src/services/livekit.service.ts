import "server-only";

import { prisma } from "@/lib/db";
import { parseMeetingMetadata } from "@/lib/meetings/meeting-mapper";
import {
  closeLiveKitRoom,
  createLiveKitRoom,
  deleteLiveKitRoom,
  generateHostToken,
  generateParticipantToken,
  generateViewerToken,
  getLiveKitRoom,
  listLiveKitParticipants,
  lockLiveKitRoom,
  unlockLiveKitRoom,
  startMeetingRecording,
  stopMeetingRecording,
  checkLiveKitHealth,
  muteLiveKitParticipant,
  removeLiveKitParticipant,
  promoteLiveKitParticipant,
  demoteLiveKitParticipant,
  transferLiveKitHost,
  syncPresenceToDatabase,
} from "@/lib/livekit/server";
import { updateLiveKitRoomMetadata } from "@/lib/livekit/rooms";
import { meetingRequiresLobby } from "@/lib/meetings/lobby";
import { buildRoomName } from "@/lib/livekit/utils";
import { normalizeLiveKitRole } from "@/lib/livekit/permissions";
import type {
  CreateLiveKitRoomInput,
  GenerateTokenInput,
  LiveKitStartRecordingInput,
  LiveKitStopRecordingInput,
} from "@/lib/validations/livekit.schema";
import type { LiveKitHealthStatus, LiveKitTokenResult } from "@/types/livekit.types";
import { AppError } from "@/utils/errors";

async function getMeetingForLiveKit(meetingId: string, userId: string) {
  const meeting = await prisma.meeting.findFirst({
    where: { id: meetingId, deletedAt: null },
    include: {
      settings: true,
      hosts: {
        include: {
          user: {
            include: {
              wallets: { where: { deletedAt: null, isPrimary: true }, take: 1 },
            },
          },
        },
      },
    },
  });

  if (!meeting) {
    throw new AppError("Meeting not found", 404);
  }

  const isHost = meeting.creatorId === userId || meeting.hosts.some((h) => h.userId === userId);
  return { meeting, isHost };
}

async function resolveHostWallet(meeting: {
  creatorId: string;
  hosts: Array<{ user: { wallets: Array<{ address: string }> } }>;
}): Promise<string> {
  const hostWallet =
    meeting.hosts[0]?.user.wallets[0]?.address ??
    (
      await prisma.wallet.findFirst({
        where: { userId: meeting.creatorId, isPrimary: true, deletedAt: null },
      })
    )?.address;
  return hostWallet ?? meeting.creatorId;
}

export const livekitService = {
  async createRoom(userId: string, input: CreateLiveKitRoomInput) {
    const { meeting, isHost } = await getMeetingForLiveKit(input.meetingId, userId);
    if (!isHost) throw new AppError("Only hosts can create LiveKit rooms", 403);

    const hostWallet = await resolveHostWallet(meeting);

    const room = await createLiveKitRoom({
      meetingId: meeting.id,
      meetingCode: meeting.code,
      hostWallet,
      workspaceId: meeting.workspaceId,
      meetingType: meeting.type,
      visibility: meeting.visibility,
      createdBy: userId,
      maxParticipants: input.maxParticipants ?? meeting.maxParticipants,
      emptyTimeout: input.emptyTimeout,
      waitingRoomEnabled: input.waitingRoomEnabled,
      expiresAt: meeting.expiresAt,
    });

    await prisma.meeting.update({
      where: { id: meeting.id },
      data: {
        livekitRoomName: room.name,
        livekitRoomSid: room.sid,
        livekitCreatedAt: new Date(),
        status: "WAITING",
      },
    });

    return room;
  },

  async deleteRoom(userId: string, meetingId: string) {
    const { meeting, isHost } = await getMeetingForLiveKit(meetingId, userId);
    if (!isHost) throw new AppError("Only hosts can delete LiveKit rooms", 403);
    const roomName = buildRoomName(meeting.code);
    await deleteLiveKitRoom(meetingId, roomName, userId);
    await prisma.meeting.update({
      where: { id: meeting.id },
      data: { livekitEndedAt: new Date() },
    });
  },

  async closeRoom(userId: string, meetingId: string) {
    const { meeting, isHost } = await getMeetingForLiveKit(meetingId, userId);
    if (!isHost) throw new AppError("Only hosts can close LiveKit rooms", 403);
    await closeLiveKitRoom(meetingId, buildRoomName(meeting.code), userId);
    await prisma.meeting.update({
      where: { id: meeting.id },
      data: { status: "ENDED", endedAt: new Date(), livekitEndedAt: new Date() },
    });
  },

  async endRoom(userId: string, meetingId: string) {
    return this.closeRoom(userId, meetingId);
  },

  async lockRoom(userId: string, meetingId: string) {
    const { meeting, isHost } = await getMeetingForLiveKit(meetingId, userId);
    if (!isHost) throw new AppError("Only hosts can lock rooms", 403);
    return lockLiveKitRoom(meetingId, buildRoomName(meeting.code), userId);
  },

  async unlockRoom(userId: string, meetingId: string) {
    const { meeting, isHost } = await getMeetingForLiveKit(meetingId, userId);
    if (!isHost) throw new AppError("Only hosts can unlock rooms", 403);
    return unlockLiveKitRoom(meetingId, buildRoomName(meeting.code), userId);
  },

  async getRoom(userId: string, meetingId: string) {
    await getMeetingForLiveKit(meetingId, userId);
    const meeting = await prisma.meeting.findUniqueOrThrow({ where: { id: meetingId } });
    return getLiveKitRoom(meetingId, buildRoomName(meeting.code));
  },

  async generateToken(userId: string, input: GenerateTokenInput): Promise<LiveKitTokenResult> {
    const { meeting, isHost } = await getMeetingForLiveKit(input.meetingId, userId);
    const hostWallet = await resolveHostWallet(meeting);
    const wallet = await prisma.wallet.findFirst({
      where: { userId, deletedAt: null, isPrimary: true },
    });
    const metadata = parseMeetingMetadata(meeting.metadata);
    const lobbyOn = meetingRequiresLobby({
      lobbyEnabled: meeting.settings?.lobbyEnabled,
      waitingRoom: meeting.settings?.waitingRoom,
      hostApproval: metadata.hostApproval,
    });
    const role = normalizeLiveKitRole(input.role, isHost);
    const roomName = buildRoomName(meeting.code);

    let room = await getLiveKitRoom(meeting.id, roomName);
    if (!room) {
      room = await createLiveKitRoom({
        meetingId: meeting.id,
        meetingCode: meeting.code,
        hostWallet,
        workspaceId: meeting.workspaceId,
        meetingType: meeting.type,
        visibility: meeting.visibility,
        createdBy: userId,
        maxParticipants: meeting.maxParticipants,
        waitingRoomEnabled: lobbyOn,
        expiresAt: meeting.expiresAt,
      });
      await prisma.meeting.update({
        where: { id: meeting.id },
        data: {
          livekitRoomName: room.name,
          livekitRoomSid: room.sid,
          livekitCreatedAt: new Date(),
        },
      });
    } else if (room.metadata && room.metadata.waitingRoomEnabled !== lobbyOn) {
      room = await updateLiveKitRoomMetadata(meeting.id, roomName, {
        ...room.metadata,
        waitingRoomEnabled: lobbyOn,
      });
    }

    const displayName =
      input.displayName ??
      (
        await prisma.userProfile.findUnique({
          where: { userId },
          select: { displayName: true },
        })
      )?.displayName ??
      wallet?.address ??
      userId;

    const tokenInput = {
      roomName,
      identity: userId,
      name: displayName,
      meetingId: meeting.id,
      walletAddress: wallet?.address ?? hostWallet,
      workspaceId: meeting.workspaceId,
      waitingRoom: role !== "HOST" && role !== "MODERATOR" && lobbyOn,
    };

    if (role === "HOST") return generateHostToken(tokenInput);
    if (role === "VIEWER") return generateViewerToken(tokenInput);
    return generateParticipantToken({ ...tokenInput, role });
  },

  async listParticipants(userId: string, meetingId: string) {
    await getMeetingForLiveKit(meetingId, userId);
    const meeting = await prisma.meeting.findUniqueOrThrow({ where: { id: meetingId } });
    return listLiveKitParticipants(meetingId, buildRoomName(meeting.code));
  },

  async muteParticipant(
    userId: string,
    meetingId: string,
    identity: string,
    trackSid: string,
    muted: boolean,
  ) {
    const { isHost } = await getMeetingForLiveKit(meetingId, userId);
    if (!isHost) throw new AppError("Only hosts can mute participants", 403);
    const meeting = await prisma.meeting.findUniqueOrThrow({ where: { id: meetingId } });
    await muteLiveKitParticipant(
      meetingId,
      buildRoomName(meeting.code),
      identity,
      trackSid,
      muted,
      userId,
    );
  },

  async removeParticipant(userId: string, meetingId: string, identity: string) {
    const { isHost } = await getMeetingForLiveKit(meetingId, userId);
    if (!isHost) throw new AppError("Only hosts can remove participants", 403);
    const meeting = await prisma.meeting.findUniqueOrThrow({ where: { id: meetingId } });
    await removeLiveKitParticipant(meetingId, buildRoomName(meeting.code), identity, userId);
  },

  async promoteParticipant(
    userId: string,
    meetingId: string,
    identity: string,
    role: GenerateTokenInput["role"],
  ) {
    const { isHost } = await getMeetingForLiveKit(meetingId, userId);
    if (!isHost) throw new AppError("Only hosts can promote participants", 403);
    const meeting = await prisma.meeting.findUniqueOrThrow({ where: { id: meetingId } });
    return promoteLiveKitParticipant(
      meetingId,
      buildRoomName(meeting.code),
      identity,
      normalizeLiveKitRole(role, false),
      userId,
    );
  },

  async demoteParticipant(userId: string, meetingId: string, identity: string) {
    const { isHost } = await getMeetingForLiveKit(meetingId, userId);
    if (!isHost) throw new AppError("Only hosts can demote participants", 403);
    const meeting = await prisma.meeting.findUniqueOrThrow({ where: { id: meetingId } });
    return demoteLiveKitParticipant(meetingId, buildRoomName(meeting.code), identity, userId);
  },

  async transferHost(userId: string, meetingId: string, newHostIdentity: string) {
    const { isHost } = await getMeetingForLiveKit(meetingId, userId);
    if (!isHost) throw new AppError("Only hosts can transfer host", 403);
    const meeting = await prisma.meeting.findUniqueOrThrow({ where: { id: meetingId } });
    await transferLiveKitHost(
      meetingId,
      buildRoomName(meeting.code),
      newHostIdentity,
      userId,
    );
  },

  async admitParticipant(userId: string, meetingId: string, identity: string) {
    const { isHost } = await getMeetingForLiveKit(meetingId, userId);
    if (!isHost) throw new AppError("Only hosts can admit waiting participants", 403);
    const meeting = await prisma.meeting.findUniqueOrThrow({ where: { id: meetingId } });
    const { admitWaitingParticipant } = await import("@/lib/livekit/participants");
    return admitWaitingParticipant(
      meetingId,
      buildRoomName(meeting.code),
      identity,
      userId,
    );
  },

  async startRecording(userId: string, input: LiveKitStartRecordingInput) {
    const { meeting, isHost } = await getMeetingForLiveKit(input.meetingId, userId);
    if (!isHost) throw new AppError("Only hosts can start recordings", 403);
    return startMeetingRecording({
      meetingId: meeting.id,
      roomName: buildRoomName(meeting.code),
      userId,
      mode: input.mode,
      participantIdentity: input.participantIdentity,
      trackId: input.trackId,
    });
  },

  async stopRecording(userId: string, input: LiveKitStopRecordingInput) {
    const { isHost } = await getMeetingForLiveKit(input.meetingId, userId);
    if (!isHost) throw new AppError("Only hosts can stop recordings", 403);
    return stopMeetingRecording(input.meetingId, input.egressId, userId);
  },

  async syncPresence(userId: string, meetingId: string) {
    await getMeetingForLiveKit(meetingId, userId);
    const meeting = await prisma.meeting.findUniqueOrThrow({ where: { id: meetingId } });
    return syncPresenceToDatabase(meetingId, buildRoomName(meeting.code));
  },

  async getHealth(): Promise<LiveKitHealthStatus> {
    return checkLiveKitHealth();
  },
};
