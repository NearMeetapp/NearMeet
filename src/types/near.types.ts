export interface NearWalletAccount {
  accountId: string;
  publicKey: string;
}

export interface NearSignatureResult {
  accountId: string;
  publicKey: string;
  signature: string;
}

export type NearNetwork = "testnet" | "mainnet";

export interface NearConfig {
  networkId: NearNetwork;
  nodeUrl: string;
  walletUrl: string;
  helperUrl: string;
  explorerUrl: string;
  nearExplorerUrl: string;
  contractId?: string;
}

export type OnChainVerificationStatus = "PENDING" | "SUBMITTED" | "CONFIRMED" | "FAILED";

export type ContractMeetingStatus =
  | "Draft"
  | "Scheduled"
  | "Active"
  | "Ended"
  | "Cancelled"
  | "Archived";

export type ContractVisibility = "Public" | "Private" | "Workspace";

export type ContractAttendanceStatus = "Joined" | "Left" | "Verified";

export type ContractVerificationKind =
  | "MeetingCreated"
  | "MeetingStarted"
  | "MeetingEnded"
  | "AttendanceFinalized"
  | "RecordingAvailable"
  | "AiSummary";

export interface ContractMeetingRecord {
  meeting_id: string;
  meeting_code: string;
  owner_wallet: string;
  workspace?: string | null;
  created_at: number;
  scheduled_at?: number | null;
  ended_at?: number | null;
  visibility: ContractVisibility;
  status: ContractMeetingStatus;
  metadata_hash: string;
  version: number;
  host_verified_at?: number | null;
  host_verification_hash?: string | null;
}

export interface ContractAttendanceRecord {
  participant_wallet: string;
  join_time: number;
  leave_time?: number | null;
  duration_secs: number;
  verification_status: ContractAttendanceStatus;
}

export interface ContractOwnershipRecord {
  from_wallet?: string | null;
  to_wallet: string;
  transferred_at: number;
}

export interface ContractVerificationRecord {
  kind: ContractVerificationKind;
  timestamp: number;
  verification_hash: string;
}

export interface OnChainMeetingDetail {
  id: string;
  meetingId: string;
  network: NearNetwork;
  contractId: string;
  meetingHash: string;
  transactionHash: string | null;
  blockHeight: string | null;
  verificationStatus: OnChainVerificationStatus;
  verifiedAt: string | null;
  ownerWallet: string;
  createdAt: string;
  updatedAt: string;
  explorerTxUrl: string | null;
  explorerContractUrl: string;
  isVerified: boolean;
}

export interface CreateMeetingOnChainInput {
  meetingId: string;
  walletAddress: string;
}

export interface ContractCallPayload {
  contractId: string;
  methodName: string;
  args: Record<string, unknown>;
  gas?: string;
  deposit?: string;
}

export interface NearTransactionOutcome {
  transactionHash: string;
  blockHeight: number;
  status: "Success" | "Failure";
  logs: string[];
  error?: string;
}

export interface NearSyncResult {
  onChainMeeting: OnChainMeetingDetail;
  synced: boolean;
}

export interface NearProfileStats {
  verifiedMeetings: number;
  hostedMeetings: number;
  attendanceCount: number;
  walletReputation: number | null;
}

export interface NearContractMeeting {
  meetingId: string;
  hostWallet: string;
  meetingHash: string;
  timestamp: number;
}
