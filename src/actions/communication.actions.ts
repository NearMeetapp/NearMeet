"use server";

import { revalidatePath } from "next/cache";

import { getServerSession } from "@/lib/auth/get-session";
import { calendarService } from "@/services/calendar.service";
import { emailService } from "@/services/email.service";
import { meetingService } from "@/services/meeting.service";
import { reminderService } from "@/services/reminder.service";
import { rsvpService } from "@/services/rsvp.service";
import {
  emailPreferencesSchema,
  rsvpUpdateSchema,
  sendEmailSchema,
  sendReminderSchema,
} from "@/lib/validations/communication.schema";

async function requireUserId(): Promise<string> {
  const session = await getServerSession();
  if (!session) throw new Error("Unauthorized");
  return session.userId;
}

export async function sendInvitationAction(raw: unknown) {
  const userId = await requireUserId();
  const input = sendEmailSchema.parse(raw);
  const { invitationService } = await import("@/services/invitation.service");
  const invitations = await invitationService.createInvites(userId, input.meetingId, {
    emails: input.emails,
    message: input.message,
  });
  revalidatePath(`/dashboard/meetings/${input.meetingId}`);
  return { success: true, invitations };
}

export async function sendReminderAction(raw: unknown) {
  const userId = await requireUserId();
  const input = sendReminderSchema.parse(raw);
  const meeting = await meetingService.findById(userId, input.meetingId);
  if (!meeting) throw new Error("Meeting not found");

  for (const email of input.emails) {
    await emailService.sendMeetingReminder(userId, meeting, email);
  }
  return { success: true };
}

export async function sendCancellationAction(meetingId: string) {
  const userId = await requireUserId();
  const meeting = await meetingService.findById(userId, meetingId);
  if (!meeting) throw new Error("Meeting not found");

  const invitations = await import("@/services/invitation.service").then((m) =>
    m.invitationService.listByMeeting(meetingId, userId),
  );

  for (const inv of invitations) {
    if (inv.email) {
      await emailService.sendMeetingCancellation(userId, meeting, inv.email);
    }
  }

  await reminderService.cancelReminders(meetingId);
  revalidatePath(`/dashboard/meetings/${meetingId}`);
  return { success: true };
}

export async function sendRescheduleAction(meetingId: string) {
  const userId = await requireUserId();
  const meeting = await meetingService.findById(userId, meetingId);
  if (!meeting) throw new Error("Meeting not found");

  const invitations = await import("@/services/invitation.service").then((m) =>
    m.invitationService.listByMeeting(meetingId, userId),
  );

  for (const inv of invitations) {
    if (inv.email) {
      await emailService.sendMeetingReschedule(userId, meeting, inv.email);
    }
  }

  revalidatePath(`/dashboard/meetings/${meetingId}`);
  return { success: true };
}

export async function generateICSAction(meetingId: string) {
  const userId = await requireUserId();
  return calendarService.exportIcs(userId, meetingId);
}

export async function generateGoogleCalendarAction(meetingId: string) {
  const userId = await requireUserId();
  const meeting = await meetingService.findById(userId, meetingId);
  if (!meeting) throw new Error("Meeting not found");
  await calendarService.recordExport(userId, meetingId, "GOOGLE");
  return { url: calendarService.getGoogleLink(meeting) };
}

export async function generateOutlookCalendarAction(meetingId: string) {
  const userId = await requireUserId();
  const meeting = await meetingService.findById(userId, meetingId);
  if (!meeting) throw new Error("Meeting not found");
  await calendarService.recordExport(userId, meetingId, "OUTLOOK");
  return { url: calendarService.getOutlookLink(meeting) };
}

export async function updateRSVPAction(raw: unknown) {
  const userId = await requireUserId();
  const input = rsvpUpdateSchema.parse(raw);
  const rsvp = await rsvpService.updateRsvp(userId, input.invitationId, input.status);
  return { success: true, rsvp };
}

export async function updateEmailPreferencesAction(raw: unknown) {
  const userId = await requireUserId();
  const input = emailPreferencesSchema.parse(raw);
  const prefs = await emailService.updatePreferences(userId, input);
  revalidatePath("/dashboard/settings");
  return { success: true, prefs };
}

export async function processRemindersAction() {
  await requireUserId();
  return reminderService.processDueReminders();
}

export async function updateReminderAction(meetingId: string, reminderMinutes: number[]) {
  const userId = await requireUserId();
  const meeting = await meetingService.findById(userId, meetingId);
  if (!meeting?.scheduledAt) throw new Error("Meeting not scheduled");

  await reminderService.cancelReminders(meetingId);
  await reminderService.scheduleMeetingReminders(
    meetingId,
    new Date(meeting.scheduledAt),
    reminderMinutes,
  );
  return { success: true };
}

export async function getEmailLogsAction(meetingId: string) {
  const userId = await requireUserId();
  return emailService.listEmailLogs(meetingId, userId);
}
