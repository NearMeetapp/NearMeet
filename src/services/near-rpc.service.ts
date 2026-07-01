import "server-only";

import { nearConfig, nearNetwork } from "@/config/near";
import { env } from "@/config/env";
import type {
  ContractMeetingRecord,
  ContractAttendanceRecord,
  ContractOwnershipRecord,
  ContractVerificationRecord,
  NearTransactionOutcome,
} from "@/types/near.types";

const RPC_TIMEOUT_MS = 15_000;

export class NearRpcError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "NearRpcError";
  }
}

interface JsonRpcResponse<T> {
  result?: T;
  error?: { message: string; code?: number; data?: unknown };
}

async function rpcCall<T>(method: string, params: unknown): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), RPC_TIMEOUT_MS);

  try {
    const response = await fetch(nearConfig.nodeUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({ jsonrpc: "2.0", id: "nearmeet", method, params }),
    });

    if (!response.ok) {
      throw new NearRpcError(`RPC HTTP ${response.status}`, "RPC_HTTP");
    }

    const payload = (await response.json()) as JsonRpcResponse<T>;
    if (payload.error) {
      throw new NearRpcError(payload.error.message, String(payload.error.code));
    }
    if (payload.result === undefined) {
      throw new NearRpcError("Empty RPC response", "RPC_EMPTY");
    }
    return payload.result;
  } catch (error) {
    if (error instanceof NearRpcError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new NearRpcError("RPC request timed out", "RPC_TIMEOUT");
    }
    throw new NearRpcError(
      error instanceof Error ? error.message : "RPC request failed",
      "RPC_FAILED",
    );
  } finally {
    clearTimeout(timer);
  }
}

function encodeArgs(args: Record<string, unknown>): string {
  return Buffer.from(JSON.stringify(args)).toString("base64");
}

function decodeResult<T>(result: Uint8Array | number[] | string): T {
  const bytes =
    typeof result === "string"
      ? Buffer.from(result, "base64")
      : Buffer.from(result);
  const text = bytes.toString("utf8");
  if (!text) return null as T;
  return JSON.parse(text) as T;
}

function getContractId(): string {
  const id = nearConfig.contractId ?? env.NEXT_PUBLIC_NEAR_CONTRACT_ID;
  if (!id) {
    throw new NearRpcError("NEAR contract ID is not configured", "NO_CONTRACT");
  }
  return id;
}

export const nearRpcService = {
  getNetwork() {
    return nearNetwork;
  },

  getContractId() {
    return getContractId();
  },

  isAvailable() {
    return !!(nearConfig.contractId ?? env.NEXT_PUBLIC_NEAR_CONTRACT_ID);
  },

  async viewFunction<T>(
    methodName: string,
    args: Record<string, unknown>,
  ): Promise<T> {
    const contractId = getContractId();
    const result = await rpcCall<{ result: Uint8Array | number[] }>("query", {
      request_type: "call_function",
      finality: "final",
      account_id: contractId,
      method_name: methodName,
      args_base64: encodeArgs(args),
    });
    return decodeResult<T>(result.result);
  },

  async getMeeting(meetingId: string): Promise<ContractMeetingRecord | null> {
    return this.viewFunction<ContractMeetingRecord | null>("get_meeting", {
      meeting_id: meetingId,
    });
  },

  async getMeetingByCode(code: string): Promise<ContractMeetingRecord | null> {
    return this.viewFunction<ContractMeetingRecord | null>("get_meeting_by_code", {
      meeting_code: code,
    });
  },

  async meetingExists(meetingId: string): Promise<boolean> {
    return this.viewFunction<boolean>("meeting_exists", { meeting_id: meetingId });
  },

  async getMeetingsByOwner(ownerWallet: string): Promise<ContractMeetingRecord[]> {
    return this.viewFunction<ContractMeetingRecord[]>("get_meetings_by_owner", {
      owner_wallet: ownerWallet,
    });
  },

  async getMeetingCount(): Promise<number> {
    const count = await this.viewFunction<string | number>("get_meeting_count", {});
    return Number(count);
  },

  async verifyOwner(meetingId: string, wallet: string): Promise<boolean> {
    return this.viewFunction<boolean>("verify_owner", {
      meeting_id: meetingId,
      wallet,
    });
  },

  async ownershipHistory(meetingId: string): Promise<ContractOwnershipRecord[]> {
    return this.viewFunction<ContractOwnershipRecord[]>("ownership_history", {
      meeting_id: meetingId,
    });
  },

  async attendanceHistory(meetingId: string): Promise<ContractAttendanceRecord[]> {
    return this.viewFunction<ContractAttendanceRecord[]>("attendance_history", {
      meeting_id: meetingId,
    });
  },

  async attendanceCount(meetingId: string): Promise<number> {
    const count = await this.viewFunction<string | number>("attendance_count", {
      meeting_id: meetingId,
    });
    return Number(count);
  },

  async getVerifications(meetingId: string): Promise<ContractVerificationRecord[]> {
    return this.viewFunction<ContractVerificationRecord[]>("get_verifications", {
      meeting_id: meetingId,
    });
  },

  async getTransactionOutcome(
    txHash: string,
    signerAccountId: string,
  ): Promise<NearTransactionOutcome> {
    const outcome = await rpcCall<{
      transaction?: { hash?: string };
      transaction_outcome?: { block_hash?: string };
      status?: { SuccessValue?: string; Failure?: { error_message?: string } };
      receipts_outcome?: Array<{ outcome?: { logs?: string[]; status?: unknown } }>;
    }>("tx", [txHash, signerAccountId]);

    const logs =
      outcome.receipts_outcome?.flatMap((r) => r.outcome?.logs ?? []) ?? [];

    const statusRaw = outcome.status;
    let status: "Success" | "Failure" = "Success";
    let error: string | undefined;

    if (statusRaw && typeof statusRaw === "object" && "Failure" in statusRaw) {
      status = "Failure";
      const failure = statusRaw.Failure as { error_message?: string };
      error = failure.error_message ?? "Transaction failed";
    }

    const block = await rpcCall<{ header?: { height?: number } }>("block", {
      block_id: outcome.transaction_outcome?.block_hash,
    });

    return {
      transactionHash: outcome.transaction?.hash ?? txHash,
      blockHeight: block.header?.height ?? 0,
      status,
      logs,
      error,
    };
  },
};
