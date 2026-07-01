import { describe, expect, it } from "vitest";

import { hashMeetingPassword, verifyMeetingPassword } from "@/utils/meeting-password";

describe("meeting-password", () => {
  it("hashes and verifies passwords", async () => {
    const hash = await hashMeetingPassword("secret123");
    expect(hash).toHaveLength(64);
    expect(await verifyMeetingPassword("secret123", hash)).toBe(true);
    expect(await verifyMeetingPassword("wrong", hash)).toBe(false);
  });
});
