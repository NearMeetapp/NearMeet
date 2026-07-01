import { describe, expect, it } from "vitest";

import { computeMeetingMetadataHash, computeAttendanceVerificationHash } from "@/utils/near/meeting-hash";

describe("computeMeetingMetadataHash", () => {
  it("returns deterministic sha256 hex", () => {
    const input = {
      meetingId: "550e8400-e29b-41d4-a716-446655440000",
      code: "ABC123",
      name: "Standup",
      workspaceId: null,
      scheduledAt: "2026-06-30T10:00:00.000Z",
      visibility: "PUBLIC",
      version: 1,
    };
    const a = computeMeetingMetadataHash(input);
    const b = computeMeetingMetadataHash(input);
    expect(a).toBe(b);
    expect(a).toMatch(/^[a-f0-9]{64}$/);
  });

  it("changes when version changes", () => {
    const base = {
      meetingId: "550e8400-e29b-41d4-a716-446655440000",
      code: "ABC123",
      name: "Standup",
      visibility: "PUBLIC",
      version: 1,
    };
    const v1 = computeMeetingMetadataHash(base);
    const v2 = computeMeetingMetadataHash({ ...base, version: 2 });
    expect(v1).not.toBe(v2);
  });
});

describe("computeAttendanceVerificationHash", () => {
  it("returns deterministic hash", () => {
    const hash = computeAttendanceVerificationHash("m1", "alice.testnet", 1000);
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });
});
