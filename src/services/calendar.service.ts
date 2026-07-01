import "server-only";

import type { CalendarProvider } from "@prisma/client";

import { prisma } from "@/lib/db";
import { meetingService } from "@/services/meeting.service";
import type { MeetingDetail } from "@/types/meeting.types";
import { generateIcsContent, generateIcsFilename } from "@/utils/ics-generator";
import {
  buildAppleCalendarUrl,
  buildGoogleCalendarUrl,
  buildOutlookCalendarUrl,
} from "@/utils/calendar/calendar-links";

export const calendarService = {
  async exportIcs(userId: string, meetingId: string) {
    const meeting = await meetingService.findById(userId, meetingId);
    if (!meeting) throw new Error("Meeting not found");
    const content = generateIcsContent(meeting, { method: "REQUEST" });
    const filename = generateIcsFilename(meeting);

    await prisma.calendarExport.create({
      data: { userId, meetingId, provider: "ICS", metadata: { filename } },
    });

    return { content, filename, meeting };
  },

  getGoogleLink(meeting: MeetingDetail) {
    return buildGoogleCalendarUrl(meeting);
  },

  getOutlookLink(meeting: MeetingDetail) {
    return buildOutlookCalendarUrl(meeting);
  },

  getAppleLink(meetingId: string) {
    return buildAppleCalendarUrl(meetingId);
  },

  async recordExport(userId: string, meetingId: string, provider: CalendarProvider) {
    return prisma.calendarExport.create({
      data: { userId, meetingId, provider },
    });
  },

  async listExports(userId: string, meetingId: string) {
    return prisma.calendarExport.findMany({
      where: { userId, meetingId },
      orderBy: { exportedAt: "desc" },
    });
  },
};
