import { describe, expect, it } from "vitest";

import {
  archiveOnChainMeetingSchema,
  createOnChainMeetingSchema,
  nearHistoryQuerySchema,
  transferOwnershipSchema,
  verifyAttendanceSchema,
  verifyMeetingSchema,
} from "@/lib/validations/near.schema";
import { computeMeetingMetadataHash } from "@/utils/near/meeting-hash";
import {
  buildContractExplorerUrl,
  buildTransactionExplorerUrl,
} from "@/utils/near/explorer";

describe("NEAR API integration contract", () => {
  it("validates all near API payloads", () => {
    const meetingId = "550e8400-e29b-41d4-a716-446655440000";
    expect(createOnChainMeetingSchema.safeParse({ meetingId }).success).toBe(true);
    expect(verifyMeetingSchema.safeParse({ meetingId }).success).toBe(true);
    expect(
      verifyAttendanceSchema.safeParse({
        meetingId,
        participantWallet: "alice.testnet",
      }).success,
    ).toBe(true);
    expect(
      transferOwnershipSchema.safeParse({
        meetingId,
        newOwnerWallet: "bob.testnet",
      }).success,
    ).toBe(true);
    expect(archiveOnChainMeetingSchema.safeParse({ meetingId }).success).toBe(true);
    expect(
      nearHistoryQuerySchema.safeParse({ meetingId }).success,
    ).toBe(true);
  });

  it("produces stable metadata hash for sync", () => {
    const hash = computeMeetingMetadataHash({
      meetingId: "550e8400-e29b-41d4-a716-446655440000",
      code: "ABC123",
      name: "Sync Test",
      visibility: "PUBLIC",
      version: 1,
    });
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });

  it("builds explorer URLs for dashboard links", () => {
    expect(buildTransactionExplorerUrl("testnet", "A".repeat(44))).toContain(
      "testnet.nearblocks.io",
    );
    expect(buildContractExplorerUrl("mainnet", "nearmeet.near")).toContain(
      "nearblocks.io",
    );
  });
});
