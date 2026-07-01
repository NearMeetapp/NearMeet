/**
 * NEAR smart contract interactions — delegates to near-contract and near-sync services.
 */

export {
  nearContractService,
  NearContractError,
} from "@/services/near-contract.service";
export { nearRpcService, NearRpcError } from "@/services/near-rpc.service";
export { nearSyncService } from "@/services/near-sync.service";
export { nearWalletService, NearWalletError } from "@/services/near-wallet.service";
export { nearEventsService } from "@/services/near-events.service";

export async function storeMeetingOnChain(
  meetingId: string,
  userId: string,
  meetingHash: string,
) {
  const { nearSyncService } = await import("@/services/near-sync.service");
  const { nearWalletService } = await import("@/services/near-wallet.service");
  const wallet = await nearWalletService.getPrimaryWallet(userId);
  if (!wallet) throw new Error("Wallet not found");
  return nearSyncService.markSubmitted(meetingId, wallet.id, meetingHash);
}

export async function verifyMeetingOnChain(meetingId: string) {
  const { nearSyncService } = await import("@/services/near-sync.service");
  return nearSyncService.getOnChainMeeting(meetingId);
}
