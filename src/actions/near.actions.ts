"use server";

import { revalidatePath } from "next/cache";

import { getServerSession } from "@/lib/auth/get-session";
import {
  archiveOnChainMeetingSchema,
  createOnChainMeetingSchema,
  syncMeetingSchema,
  transferOwnershipSchema,
  verifyAttendanceSchema,
  verifyMeetingSchema,
} from "@/lib/validations/near.schema";
import { nearContractService } from "@/services/near-contract.service";
import { nearRpcService } from "@/services/near-rpc.service";
import { nearSyncService } from "@/services/near-sync.service";
import { nearWalletService } from "@/services/near-wallet.service";
import { prisma } from "@/lib/db";
import { computeMeetingMetadataHash } from "@/utils/near/meeting-hash";
import type { ContractCallPayload } from "@/types/near.types";

async function requireUserId(): Promise<string> {
  const session = await getServerSession();
  if (!session) throw new Error("Unauthorized");
  return session.userId;
}

async function requireMeetingAccess(userId: string, meetingId: string) {
  const meeting = await prisma.meeting.findFirst({
    where: {
      id: meetingId,
      deletedAt: null,
      OR: [{ creatorId: userId }, { hosts: { some: { userId } } }],
    },
  });
  if (!meeting) throw new Error("Meeting not found or access denied");
  return meeting;
}

export async function createMeetingOnChain(raw: unknown) {
  const userId = await requireUserId();
  const { meetingId } = createOnChainMeetingSchema.parse(raw);
  const meeting = await requireMeetingAccess(userId, meetingId);

  const wallet = await nearWalletService.getPrimaryWallet(userId);
  if (!wallet) throw new Error("No wallet linked to account");

  nearContractService.requireEnabled();
  const call = nearContractService.buildCreateMeetingCall(meeting);
  const meetingHash = computeMeetingMetadataHash({
    meetingId: meeting.id,
    code: meeting.code,
    name: meeting.name,
    workspaceId: meeting.workspaceId,
    scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
    visibility: meeting.visibility,
    version: meeting.version,
  });

  await nearSyncService.markSubmitted(meetingId, wallet.id, meetingHash);

  revalidatePath(`/dashboard/meetings/${meetingId}`);
  return { success: true, call, walletAddress: wallet.address };
}

export async function verifyMeeting(raw: unknown) {
  const userId = await requireUserId();
  const { meetingId } = verifyMeetingSchema.parse(raw);
  await requireMeetingAccess(userId, meetingId);

  const onChain = await nearSyncService.getOnChainMeeting(meetingId);
  let chainRecord = null;

  if (nearRpcService.isAvailable()) {
    try {
      chainRecord = await nearRpcService.getMeeting(meetingId);
    } catch {
      chainRecord = null;
    }
  }

  return {
    success: true,
    onChain,
    chainRecord,
    existsOnChain: !!chainRecord,
  };
}

export async function verifyAttendance(raw: unknown) {
  const userId = await requireUserId();
  const input = verifyAttendanceSchema.parse(raw);
  await requireMeetingAccess(userId, input.meetingId);

  nearContractService.requireEnabled();
  const call = nearContractService.buildVerifyAttendanceCall(
    input.meetingId,
    input.participantWallet,
  );

  return { success: true, call };
}

export async function transferOwnership(raw: unknown) {
  const userId = await requireUserId();
  const input = transferOwnershipSchema.parse(raw);
  await requireMeetingAccess(userId, input.meetingId);

  const wallet = await nearWalletService.getPrimaryWallet(userId);
  if (!wallet) throw new Error("No wallet linked");

  nearContractService.requireEnabled();
  const call = nearContractService.buildTransferOwnershipCall(
    input.meetingId,
    input.newOwnerWallet,
  );

  return { success: true, call, walletAddress: wallet.address };
}

export async function archiveMeeting(raw: unknown) {
  const userId = await requireUserId();
  const { meetingId } = archiveOnChainMeetingSchema.parse(raw);
  await requireMeetingAccess(userId, meetingId);

  nearContractService.requireEnabled();
  const call = nearContractService.buildArchiveMeetingCall(meetingId);

  const wallet = await nearWalletService.getPrimaryWallet(userId);
  return { success: true, call, walletAddress: wallet?.address ?? null };
}

export async function syncMeeting(raw: unknown) {
  const userId = await requireUserId();
  const input = syncMeetingSchema.parse(raw);
  await requireMeetingAccess(userId, input.meetingId);

  await nearWalletService.assertUserOwnsWallet(userId, input.signerAccountId);

  const result = await nearSyncService.syncFromTransaction(
    userId,
    input.meetingId,
    input.transactionHash,
    input.signerAccountId,
  );

  revalidatePath(`/dashboard/meetings/${input.meetingId}`);
  revalidatePath("/dashboard");
  revalidatePath("/profile");

  return { success: true, ...result };
}

export async function getOnChainHistory(meetingId?: string, walletAddress?: string) {
  const userId = await requireUserId();

  if (meetingId) {
    await requireMeetingAccess(userId, meetingId);
    const [onChain, attendance, verifications, ownership] = await Promise.all([
      nearSyncService.getOnChainMeeting(meetingId),
      nearRpcService.isAvailable()
        ? nearRpcService.attendanceHistory(meetingId).catch(() => [])
        : Promise.resolve([]),
      nearRpcService.isAvailable()
        ? nearRpcService.getVerifications(meetingId).catch(() => [])
        : Promise.resolve([]),
      nearRpcService.isAvailable()
        ? nearRpcService.ownershipHistory(meetingId).catch(() => [])
        : Promise.resolve([]),
    ]);
    return { onChain, attendance, verifications, ownership };
  }

  if (walletAddress) {
    await nearWalletService.assertUserOwnsWallet(userId, walletAddress);
    const meetings = nearRpcService.isAvailable()
      ? await nearRpcService.getMeetingsByOwner(walletAddress).catch(() => [])
      : [];
    return { meetings };
  }

  const stats = await nearSyncService.getProfileStats(userId);
  return { stats };
}

export type NearServerCallResult = {
  success: boolean;
  call?: ContractCallPayload;
  walletAddress?: string | null;
};
