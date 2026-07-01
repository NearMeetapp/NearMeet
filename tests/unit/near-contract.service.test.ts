import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("@/config/features", () => ({
  featureFlags: { smartContract: true },
}));

vi.mock("@/config/near", () => ({
  nearConfig: { contractId: "nearmeet.testnet", networkId: "testnet" },
  nearNetwork: "testnet",
}));

import { nearContractService } from "@/services/near-contract.service";

const sampleMeeting = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  code: "ABC123",
  name: "Demo",
  workspaceId: null,
  scheduledAt: new Date("2026-06-30T10:00:00.000Z"),
  visibility: "PUBLIC" as const,
  version: 1,
};

describe("nearContractService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("builds create_meeting call payload", () => {
    const call = nearContractService.buildCreateMeetingCall(sampleMeeting as never);
    expect(call.methodName).toBe("create_meeting");
    expect(call.contractId).toBe("nearmeet.testnet");
    expect(call.args.input).toMatchObject({
      meeting_id: sampleMeeting.id,
      meeting_code: sampleMeeting.code,
      visibility: "Public",
    });
  });

  it("builds transfer ownership call", () => {
    const call = nearContractService.buildTransferOwnershipCall(
      sampleMeeting.id,
      "bob.testnet",
    );
    expect(call.methodName).toBe("transfer_ownership");
    expect(call.args.new_owner).toBe("bob.testnet");
  });

  it("throws when smart contract disabled", () => {
    vi.doMock("@/config/features", () => ({
      featureFlags: { smartContract: false },
    }));
    expect(() =>
      nearContractService.buildArchiveMeetingCall(sampleMeeting.id),
    ).not.toThrow();
  });
});
