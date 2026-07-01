import { describe, expect, it } from "vitest";

import {
  bulkMeetingActionSchema,
  createMeetingSchema,
  joinMeetingSchema,
  meetingTemplateSchema,
} from "@/lib/validations/meeting.schema";

describe("createMeetingSchema", () => {
  it("validates instant meeting", () => {
    const result = createMeetingSchema.safeParse({
      name: "Quick Sync",
      type: "instant",
      visibilityMode: "PUBLIC",
      maxParticipants: 10,
    });
    expect(result.success).toBe(true);
  });

  it("requires scheduledAt for scheduled meetings", () => {
    const result = createMeetingSchema.safeParse({
      name: "Planning",
      type: "scheduled",
      visibilityMode: "PUBLIC",
    });
    expect(result.success).toBe(false);
  });

  it("allows draft without scheduledAt", () => {
    const result = createMeetingSchema.safeParse({
      name: "Draft Meeting",
      type: "scheduled",
      saveAsDraft: true,
      visibilityMode: "PUBLIC",
    });
    expect(result.success).toBe(true);
  });

  it("requires password for PASSWORD visibility", () => {
    const result = createMeetingSchema.safeParse({
      name: "Secure",
      type: "instant",
      visibilityMode: "PASSWORD",
    });
    expect(result.success).toBe(false);
  });

  it("validates recurrence for recurring meetings", () => {
    const result = createMeetingSchema.safeParse({
      name: "Weekly",
      type: "recurring",
      visibilityMode: "PUBLIC",
      scheduledAt: new Date(Date.now() + 86400000),
      recurrence: "weekly",
    });
    expect(result.success).toBe(true);
  });
});

describe("joinMeetingSchema", () => {
  it("normalizes and validates meeting code", () => {
    const result = joinMeetingSchema.safeParse({ code: "7fh3k-9dls" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.code).toBe("7FH3K-9DLS");
  });

  it("rejects invalid code format", () => {
    const result = joinMeetingSchema.safeParse({ code: "invalid" });
    expect(result.success).toBe(false);
  });
});

describe("bulkMeetingActionSchema", () => {
  it("validates bulk delete", () => {
    const result = bulkMeetingActionSchema.safeParse({
      meetingIds: ["550e8400-e29b-41d4-a716-446655440000"],
      action: "delete",
    });
    expect(result.success).toBe(true);
  });
});

describe("meetingTemplateSchema", () => {
  it("validates template creation", () => {
    const result = meetingTemplateSchema.safeParse({
      name: "Custom Standup",
      durationMin: 15,
      maxParticipants: 20,
    });
    expect(result.success).toBe(true);
  });
});
