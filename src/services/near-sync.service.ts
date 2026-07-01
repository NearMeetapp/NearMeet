import "server-only";

import type { OnChainStatus, NearNetwork as PrismaNearNetwork } from "@prisma/client";

import { nearNetwork } from "@/config/near";
import { prisma } from "@/lib/db";
import { logMeetingActivity, logMeetingAudit } from "@/lib/meetings/audit";
import { nearEventsService } from "@/services/near-events.service";
import { nearRpcService } from "@/services/near-rpc.service";
import type { NearSyncResult, OnChainMeetingDetail } from "@/types/near.types";
import {
  buildContractExplorerUrl,
  buildTransactionExplorerUrl,
} from "@/utils/near/explorer";
import { computeMeetingMetadataHash } from "@/utils/near/meeting-hash";

function mapNetwork(): PrismaNearNetwork {
  return nearNetwork === "mainnet" ? "MAINNET" : "TESTNET";
}

function mapOnChainDetail(
  record: {
    id: string;
    meetingId: string;
    network: PrismaNearNetwork;
    contractId: string;
    meetingHash: string;
    transactionHash: string | null;
    blockHeight: bigint | null;
    verificationStatus: OnChainStatus;
    verifiedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    wallet: { address: string };
  },
): OnChainMeetingDetail {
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

export const nearSyncService = {
  async getOnChainMeeting(meetingId: string): Promise<OnChainMeetingDetail | null> {
    const record = await prisma.onChainMeeting.findFirst({
      where: { meetingId, deletedAt: null },
      include: { wallet: true },
    });
    return record ? mapOnChainDetail(record) : null;
  },

  async syncFromTransaction(
    userId: string,
    meetingId: string,
    transactionHash: string,
    signerAccountId: string,
  ): Promise<NearSyncResult> {
    const meeting = await prisma.meeting.findFirst({
      where: { id: meetingId, deletedAt: null },
      include: {
        hosts: { where: { userId } },
        onChainMeeting: true,
      },
    });

    if (!meeting) {
      throw new Error("Meeting not found");
    }
    if (meeting.creatorId !== userId && meeting.hosts.length === 0) {
      throw new Error("Unauthorized");
    }

    const wallet = await prisma.wallet.findFirst({
      where: { address: signerAccountId, userId, deletedAt: null },
    });
    if (!wallet) {
      throw new Error("Signer wallet not linked to user");
    }

    const outcome = await nearRpcService.getTransactionOutcome(
      transactionHash,
      signerAccountId,
    );

    const verificationStatus: OnChainStatus =
      outcome.status === "Success" ? "CONFIRMED" : "FAILED";

    const meetingHash = computeMeetingMetadataHash({
      meetingId: meeting.id,
      code: meeting.code,
      name: meeting.name,
      workspaceId: meeting.workspaceId,
      scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
      visibility: meeting.visibility,
      version: meeting.version,
    });

    const contractId = nearRpcService.getContractId();
    const events = nearEventsService.parseLogs(outcome.logs);

    const onChain = await prisma.onChainMeeting.upsert({
      where: { meetingId },
      create: {
        meetingId,
        walletId: wallet.id,
        network: mapNetwork(),
        contractId,
        meetingHash,
        transactionHash: outcome.transactionHash,
        blockHeight: BigInt(outcome.blockHeight),
        verificationStatus,
        verifiedAt: verificationStatus === "CONFIRMED" ? new Date() : null,
      },
      update: {
        transactionHash: outcome.transactionHash,
        blockHeight: BigInt(outcome.blockHeight),
        meetingHash,
        verificationStatus,
        verifiedAt: verificationStatus === "CONFIRMED" ? new Date() : null,
      },
      include: { wallet: true },
    });

    await this.syncAttendanceFromChain(meetingId, userId);

    await logMeetingAudit(userId, "UPDATE", meetingId, undefined, {
      onChain: true,
      transactionHash: outcome.transactionHash,
      blockHeight: outcome.blockHeight,
      verificationStatus,
    });

    await logMeetingActivity(
      userId,
      meetingId,
      "ON_CHAIN_SYNC",
      "Blockchain meeting record synchronized",
      {
        transactionHash: outcome.transactionHash,
        events: events.map((e) => e.type),
      },
    );

    return {
      onChainMeeting: mapOnChainDetail(onChain),
      synced: verificationStatus === "CONFIRMED",
    };
  },

  async syncAttendanceFromChain(meetingId: string, userId?: string) {
    if (!nearRpcService.isAvailable()) return;

    try {
      const records = await nearRpcService.attendanceHistory(meetingId);
      for (const record of records) {
        const wallet = await prisma.wallet.findFirst({
          where: { address: record.participant_wallet, deletedAt: null },
        });

        const existing = await prisma.meetingAttendance.findFirst({
          where: {
            meetingId,
            userId: wallet?.userId ?? undefined,
          },
          orderBy: { joinedAt: "desc" },
        });

        if (existing) {
          await prisma.meetingAttendance.update({
            where: { id: existing.id },
            data: {
              leftAt: record.leave_time
                ? new Date(Math.floor(record.leave_time / 1_000_000))
                : existing.leftAt,
              durationSecs: Number(record.duration_secs),
            },
          });
        } else if (wallet?.userId) {
          await prisma.meetingAttendance.create({
            data: {
              meetingId,
              userId: wallet.userId,
              joinedAt: new Date(Math.floor(record.join_time / 1_000_000)),
              leftAt: record.leave_time
                ? new Date(Math.floor(record.leave_time / 1_000_000))
                : null,
              durationSecs: Number(record.duration_secs),
            },
          });
        }

        if (record.verification_status === "Verified" && userId) {
          await logMeetingActivity(
            userId,
            meetingId,
            "ATTENDANCE_VERIFIED",
            `Attendance verified for ${record.participant_wallet}`,
            {
              participantWallet: record.participant_wallet,
              verificationStatus: record.verification_status,
            },
          );
        }
      }
    } catch {
      // Chain may be unavailable during sync — non-fatal
    }
  },

  async markSubmitted(meetingId: string, walletId: string, meetingHash: string) {
    const contractId = nearRpcService.getContractId();
    return prisma.onChainMeeting.upsert({
      where: { meetingId },
      create: {
        meetingId,
        walletId,
        network: mapNetwork(),
        contractId,
        meetingHash,
        verificationStatus: "SUBMITTED",
      },
      update: {
        verificationStatus: "SUBMITTED",
        meetingHash,
      },
      include: { wallet: true },
    });
  },

  async getProfileStats(userId: string) {
    const wallet = await prisma.wallet.findFirst({
      where: { userId, deletedAt: null, isPrimary: true },
    });
    const primaryWallet =
      wallet ??
      (await prisma.wallet.findFirst({
        where: { userId, deletedAt: null },
        orderBy: { lastConnected: "desc" },
      }));

    const verifiedMeetings = await prisma.onChainMeeting.count({
      where: {
        verificationStatus: "CONFIRMED",
        wallet: { userId },
        deletedAt: null,
      },
    });

    const hostedMeetings = await prisma.meeting.count({
      where: { creatorId: userId, deletedAt: null },
    });

    const attendanceCount = await prisma.meetingAttendance.count({
      where: { userId },
    });

    let onChainHosted = 0;
    if (primaryWallet) {
      try {
        if (nearRpcService.isAvailable()) {
          const chainMeetings = await nearRpcService.getMeetingsByOwner(
            primaryWallet.address,
          );
          onChainHosted = chainMeetings.length;
        }
      } catch {
        onChainHosted = verifiedMeetings;
      }
    }

    return {
      verifiedMeetings,
      hostedMeetings,
      attendanceCount,
      onChainHosted,
      walletReputation: null as number | null,
    };
  },
};
