import { z } from "zod";

export const nearMeetingIdSchema = z.string().uuid();

export const nearWalletSchema = z
  .string()
  .min(2)
  .max(64)
  .regex(/^[a-z0-9._-]+\.(near|testnet|tg)$/i, "Invalid NEAR account ID");

export const nearTxHashSchema = z
  .string()
  .regex(/^[A-Za-z0-9]{43,44}$/, "Invalid transaction hash");

export const createOnChainMeetingSchema = z.object({
  meetingId: nearMeetingIdSchema,
});

export const verifyMeetingSchema = z.object({
  meetingId: nearMeetingIdSchema,
});

export const verifyAttendanceSchema = z.object({
  meetingId: nearMeetingIdSchema,
  participantWallet: nearWalletSchema,
});

export const transferOwnershipSchema = z.object({
  meetingId: nearMeetingIdSchema,
  newOwnerWallet: nearWalletSchema,
});

export const archiveOnChainMeetingSchema = z.object({
  meetingId: nearMeetingIdSchema,
});

export const syncMeetingSchema = z.object({
  meetingId: nearMeetingIdSchema,
  transactionHash: nearTxHashSchema,
  signerAccountId: nearWalletSchema,
});

export const nearHistoryQuerySchema = z.object({
  meetingId: nearMeetingIdSchema.optional(),
  walletAddress: nearWalletSchema.optional(),
});

export const submitTransactionSchema = z.object({
  meetingId: nearMeetingIdSchema,
  transactionHash: nearTxHashSchema,
  signerAccountId: nearWalletSchema,
  action: z.enum([
    "create",
    "verify",
    "attendance",
    "ownership",
    "archive",
    "sync",
  ]),
});

export type CreateOnChainMeetingInput = z.infer<typeof createOnChainMeetingSchema>;
export type SyncMeetingInput = z.infer<typeof syncMeetingSchema>;
