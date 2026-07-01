import { describe, expect, it } from "vitest";

import {
  bulkMeetingActionSchema,
  createMeetingSchema,
  inviteMeetingSchema,
  joinMeetingSchema,
} from "@/lib/validations/meeting.schema";

describe("meetings API contract", () => {
  it("create payload matches API expectations", () => {
    const payload = createMeetingSchema.parse({
      name: "API Test Meeting",
      type: "instant",
      visibilityMode: "PUBLIC",
      maxParticipants: 25,
      durationMin: 30,
    });

    expect(payload.name).toBe("API Test Meeting");
    expect(payload.type).toBe("instant");
    expect(payload.visibilityMode).toBe("PUBLIC");
  });

  it("join payload normalizes code for API", () => {
    const payload = joinMeetingSchema.parse({ code: "7fh3k-9dls" });
    expect(payload.code).toBe("7FH3K-9DLS");
  });

  it("bulk action schema validates meeting IDs", () => {
    const result = bulkMeetingActionSchema.safeParse({
      meetingIds: ["550e8400-e29b-41d4-a716-446655440000"],
      action: "archive",
    });
    expect(result.success).toBe(true);
  });
});

describe("invitation schema", () => {
  it("validates invite by email", () => {
    const result = inviteMeetingSchema.safeParse({
      meetingId: "550e8400-e29b-41d4-a716-446655440000",
      emails: ["guest@example.com"],
      message: "Join us!",
    });
    expect(result.success).toBe(true);
  });
});
