import "server-only";

import type { Meeting } from "@prisma/client";

import { nearConfig } from "@/config/near";
import { featureFlags } from "@/config/features";
import type { ContractCallPayload } from "@/types/near.types";
import { computeMeetingMetadataHash } from "@/utils/near/meeting-hash";

const DEFAULT_GAS = "300000000000000";
const DEFAULT_DEPOSIT = "0";

function mapVisibility(visibility: string): "Public" | "Private" | "Workspace" {
  if (visibility === "WORKSPACE") return "Workspace";
  if (visibility === "PUBLIC") return "Public";
  return "Private";
}

function toNanos(iso: string | null | undefined): number | null {
  if (!iso) return null;
  return Math.floor(new Date(iso).getTime()) * 1_000_000;
}

export class NearContractError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NearContractError";
  }
}

export const nearContractService = {
  isEnabled() {
    return featureFlags.smartContract && !!nearConfig.contractId;
  },

  requireEnabled() {
    if (!this.isEnabled()) {
      throw new NearContractError("Smart contract integration is disabled");
    }
    if (!nearConfig.contractId) {
      throw new NearContractError("NEAR contract ID is not configured");
    }
  },

  buildCreateMeetingCall(meeting: Meeting): ContractCallPayload {
    this.requireEnabled();
    const metadataHash = computeMeetingMetadataHash({
      meetingId: meeting.id,
      code: meeting.code,
      name: meeting.name,
      workspaceId: meeting.workspaceId,
      scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
      visibility: meeting.visibility,
      version: meeting.version,
    });

    return {
      contractId: nearConfig.contractId!,
      methodName: "create_meeting",
      args: {
        input: {
          meeting_id: meeting.id,
          meeting_code: meeting.code,
          workspace: meeting.workspaceId,
          scheduled_at: toNanos(meeting.scheduledAt?.toISOString() ?? null),
          visibility: mapVisibility(meeting.visibility),
          metadata_hash: metadataHash,
        },
      },
      gas: DEFAULT_GAS,
      deposit: DEFAULT_DEPOSIT,
    };
  },

  buildUpdateMetadataCall(meeting: Meeting): ContractCallPayload {
    this.requireEnabled();
    const metadataHash = computeMeetingMetadataHash({
      meetingId: meeting.id,
      code: meeting.code,
      name: meeting.name,
      workspaceId: meeting.workspaceId,
      scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
      visibility: meeting.visibility,
      version: meeting.version,
    });

    return {
      contractId: nearConfig.contractId!,
      methodName: "update_meeting_metadata",
      args: {
        input: {
          meeting_id: meeting.id,
          metadata_hash: metadataHash,
          scheduled_at: toNanos(meeting.scheduledAt?.toISOString() ?? null),
          visibility: mapVisibility(meeting.visibility),
        },
      },
      gas: DEFAULT_GAS,
      deposit: DEFAULT_DEPOSIT,
    };
  },

  buildStartMeetingCall(meetingId: string): ContractCallPayload {
    this.requireEnabled();
    return {
      contractId: nearConfig.contractId!,
      methodName: "start_meeting",
      args: { meeting_id: meetingId },
      gas: DEFAULT_GAS,
      deposit: DEFAULT_DEPOSIT,
    };
  },

  buildCloseMeetingCall(meetingId: string): ContractCallPayload {
    this.requireEnabled();
    return {
      contractId: nearConfig.contractId!,
      methodName: "close_meeting",
      args: { meeting_id: meetingId },
      gas: DEFAULT_GAS,
      deposit: DEFAULT_DEPOSIT,
    };
  },

  buildArchiveMeetingCall(meetingId: string): ContractCallPayload {
    this.requireEnabled();
    return {
      contractId: nearConfig.contractId!,
      methodName: "archive_meeting",
      args: { meeting_id: meetingId },
      gas: DEFAULT_GAS,
      deposit: DEFAULT_DEPOSIT,
    };
  },

  buildTransferOwnershipCall(
    meetingId: string,
    newOwner: string,
  ): ContractCallPayload {
    this.requireEnabled();
    return {
      contractId: nearConfig.contractId!,
      methodName: "transfer_ownership",
      args: { meeting_id: meetingId, new_owner: newOwner },
      gas: DEFAULT_GAS,
      deposit: DEFAULT_DEPOSIT,
    };
  },

  buildJoinMeetingCall(meetingId: string): ContractCallPayload {
    this.requireEnabled();
    return {
      contractId: nearConfig.contractId!,
      methodName: "join_meeting",
      args: { meeting_id: meetingId },
      gas: DEFAULT_GAS,
      deposit: DEFAULT_DEPOSIT,
    };
  },

  buildLeaveMeetingCall(meetingId: string): ContractCallPayload {
    this.requireEnabled();
    return {
      contractId: nearConfig.contractId!,
      methodName: "leave_meeting",
      args: { meeting_id: meetingId },
      gas: DEFAULT_GAS,
      deposit: DEFAULT_DEPOSIT,
    };
  },

  buildVerifyAttendanceCall(
    meetingId: string,
    participantWallet: string,
  ): ContractCallPayload {
    this.requireEnabled();
    return {
      contractId: nearConfig.contractId!,
      methodName: "verify_attendance",
      args: { meeting_id: meetingId, participant: participantWallet },
      gas: DEFAULT_GAS,
      deposit: DEFAULT_DEPOSIT,
    };
  },

  buildFinalizeAttendanceCall(
    meetingId: string,
    verificationHash: string,
  ): ContractCallPayload {
    this.requireEnabled();
    return {
      contractId: nearConfig.contractId!,
      methodName: "finalize_attendance",
      args: { meeting_id: meetingId, verification_hash: verificationHash },
      gas: DEFAULT_GAS,
      deposit: DEFAULT_DEPOSIT,
    };
  },
};
