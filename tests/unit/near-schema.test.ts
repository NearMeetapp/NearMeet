import { describe, expect, it } from "vitest";

import {
  createOnChainMeetingSchema,
  nearWalletSchema,
  syncMeetingSchema,
} from "@/lib/validations/near.schema";

describe("near.schema", () => {
  it("validates NEAR wallet account id", () => {
    expect(nearWalletSchema.safeParse("alice.testnet").success).toBe(true);
    expect(nearWalletSchema.safeParse("invalid").success).toBe(false);
  });

  it("validates create on-chain meeting input", () => {
    const result = createOnChainMeetingSchema.safeParse({
      meetingId: "550e8400-e29b-41d4-a716-446655440000",
    });
    expect(result.success).toBe(true);
  });

  it("validates sync meeting input", () => {
    const result = syncMeetingSchema.safeParse({
      meetingId: "550e8400-e29b-41d4-a716-446655440000",
      transactionHash: "A".repeat(44),
      signerAccountId: "alice.testnet",
    });
    expect(result.success).toBe(true);
  });
});
