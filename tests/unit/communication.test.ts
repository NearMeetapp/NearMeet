import { describe, expect, it } from "vitest";

import { buildGoogleCalendarUrl, buildOutlookCalendarUrl } from "@/utils/calendar/calendar-links";
import { generateIcsContent, buildEmailRenderContext } from "@/utils/ics-generator";
import { formatMeetingTime, detectUserTimezone } from "@/services/timezone.service";
import { DEFAULT_REMINDER_MINUTES } from "@/types/communication.types";
import type { MeetingDetail } from "@/types/meeting.types";

const mockMeeting: MeetingDetail = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  code: "ABC12-DEF3",
  name: "Team Sync",
  description: "Weekly sync",
  type: "SCHEDULED",
  status: "SCHEDULED",
  visibility: "PUBLIC",
  visibilityMode: "PUBLIC",
  passwordProtected: false,
  maxParticipants: 10,
  scheduledAt: "2026-07-01T10:00:00.000Z",
  startedAt: null,
  endedAt: null,
  expiresAt: null,
  version: 1,
  createdAt: "2026-06-01T00:00:00.000Z",
  updatedAt: "2026-06-01T00:00:00.000Z",
  creatorId: "user-1",
  workspaceId: null,
  hostWallet: "host.near",
  hostName: "Host",
  meetingUrl: "https://nearmeet.app/meeting/ABC12-DEF3",
  personalLink: null,
  vanityUrl: null,
  metadata: {},
  settings: {} as MeetingDetail["settings"],
  schedule: {
    scheduledAt: "2026-07-01T10:00:00.000Z",
    timezone: "UTC",
    durationMin: 60,
    emailReminder: true,
    pushReminder: true,
    reminderMinutes: [],
  },
  participantCount: 0,
  hasRecording: false,
  isFavorite: false,
  isPinned: false,
  icsUrl: null,
};

describe("enhanced ics-generator", () => {
  it("includes organizer and sequence", () => {
    const ics = generateIcsContent(mockMeeting, {
      sequence: 2,
      organizerEmail: "host@nearmeet.app",
      organizerName: "Host",
      attendees: [{ email: "guest@example.com", name: "Guest" }],
    });
    expect(ics).toContain("SEQUENCE:2");
    expect(ics).toContain("ORGANIZER");
    expect(ics).toContain("ATTENDEE");
    expect(ics).toContain("X-NEAR-WALLET:host.near");
  });

  it("builds email render context with RSVP urls", () => {
    const ctx = buildEmailRenderContext(mockMeeting, { inviteToken: "tok-123" });
    expect(ctx.rsvpAcceptUrl).toContain("tok-123");
    expect(ctx.meetingTitle).toBe("Team Sync");
  });
});

describe("calendar links", () => {
  it("builds google calendar url", () => {
    const url = buildGoogleCalendarUrl(mockMeeting);
    expect(url).toContain("calendar.google.com");
    expect(url).toContain(encodeURIComponent("Team Sync"));
  });

  it("builds outlook calendar url", () => {
    const url = buildOutlookCalendarUrl(mockMeeting);
    expect(url).toContain("outlook.live.com");
  });
});

describe("timezone service", () => {
  it("formats meeting time", () => {
    const formatted = formatMeetingTime("2026-07-01T10:00:00.000Z", "UTC");
    expect(formatted.length).toBeGreaterThan(0);
  });

  it("detects timezone string", () => {
    expect(typeof detectUserTimezone()).toBe("string");
  });
});

describe("reminder defaults", () => {
  it("includes standard intervals", () => {
    expect(DEFAULT_REMINDER_MINUTES).toContain(1440);
    expect(DEFAULT_REMINDER_MINUTES).toContain(5);
  });
});

describe("communication schema", () => {
  it("validates email preferences", async () => {
    const { emailPreferencesSchema } = await import("@/lib/validations/communication.schema");
    const parsed = emailPreferencesSchema.parse({ receiveInvitations: true, timezone: "UTC" });
    expect(parsed.timezone).toBe("UTC");
  });
});
