import { describe, expect, it } from "vitest";

import { generateIcsContent, generateIcsFilename } from "@/utils/ics-generator";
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
  schedule: { scheduledAt: "2026-07-01T10:00:00.000Z", timezone: "UTC", durationMin: 60, emailReminder: true, pushReminder: true, reminderMinutes: [] },
  participantCount: 0,
  hasRecording: false,
  isFavorite: false,
  isPinned: false,
  icsUrl: null,
};

describe("ics-generator", () => {
  it("generates valid ICS content", () => {
    const ics = generateIcsContent(mockMeeting);
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("Team Sync");
    expect(ics).toContain("END:VCALENDAR");
  });

  it("generates filename from meeting name", () => {
    expect(generateIcsFilename(mockMeeting)).toBe("team-sync.ics");
  });
});
