"use client";

import { useQuery } from "@tanstack/react-query";

import type {
  ContractAttendanceRecord,
  ContractOwnershipRecord,
  ContractVerificationRecord,
  OnChainMeetingDetail,
} from "@/types/near.types";

interface OnChainHistoryResponse {
  onChain: OnChainMeetingDetail | null;
  attendance: ContractAttendanceRecord[];
  verifications: ContractVerificationRecord[];
  ownership: ContractOwnershipRecord[];
}

export function useOnChainMeeting(meetingId: string) {
  return useQuery({
    queryKey: ["on-chain-meeting", meetingId],
    queryFn: async (): Promise<OnChainHistoryResponse> => {
      const res = await fetch(`/api/near/history?meetingId=${meetingId}`);
      if (!res.ok) throw new Error("Failed to load on-chain data");
      const payload = await res.json();
      return payload.data;
    },
    enabled: !!meetingId,
  });
}
