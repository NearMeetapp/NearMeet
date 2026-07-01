import "server-only";

import type { CalendarProvider, EmailTemplateKind } from "@prisma/client";

import { prisma } from "@/lib/db";
import { logMeetingActivity, logMeetingAudit } from "@/lib/meetings/audit";
import { checkEmailRateLimit } from "@/lib/email/rate-limit";
import { emailQueue, buildQueueJob } from "@/lib/email/queue";
import { renderEmailTemplate } from "@/lib/email/renderer";
import { sendEmailViaResend } from "@/lib/email/resend";
import { withRetry } from "@/lib/email/retry";
import { updateDeliveryStatus } from "@/lib/email/tracking";
import { featureFlags } from "@/config/features";
import { notificationService } from "@/services/notification.service";
import type { EmailLogRecord, EmailRenderContext } from "@/types/communication.types";
import type { MeetingDetail } from "@/types/meeting.types";
import { generateIcsContent, generateIcsFilename, buildEmailRenderContext } from "@/utils/ics-generator";
import { buildGoogleCalendarUrl, buildOutlookCalendarUrl } from "@/utils/calendar/calendar-links";

async function processQueueJob(job: Parameters<Parameters<typeof emailQueue.setProcessor>[0]>[0]) {
  const delivery = await prisma.emailDelivery.findFirst({
    where: { emailLog: { id: job.id } },
  });
  if (!delivery) return;

  const result = await withRetry(() => sendEmailViaResend(job.payload), {
    maxAttempts: job.maxAttempts,
  });

    if (result.success) {
      await updateDeliveryStatus(delivery.id, "SENT", {
        resendId: result.resendId ?? undefined,
        sentAt: new Date(),
      });
      if (job.meta.userId) {
        await notificationService.create(
          job.meta.userId,
          "Email delivered",
          `Email sent to ${job.payload.to}`,
          job.meta.meetingId ? `/dashboard/meetings/${job.meta.meetingId}` : undefined,
        );
      }
    } else {
      await updateDeliveryStatus(delivery.id, "FAILED", { lastError: result.error });
      if (job.meta.userId) {
        await notificationService.create(job.meta.userId, "Email failed", result.error ?? "Delivery failed");
      }
    }
}

emailQueue.setProcessor(processQueueJob);

export const emailService = {
  async getPreferences(userId: string) {
    return prisma.emailPreference.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });
  },

  async updatePreferences(userId: string, data: Partial<{ receiveInvitations: boolean; receiveReminders: boolean; reminderMinutes: number[]; timezone: string; calendarProvider: CalendarProvider; digestEmails: boolean; marketingEmails: boolean }>) {
    return prisma.emailPreference.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    });
  },

  async sendTemplatedEmail(options: {
    userId: string;
    meetingId?: string;
    invitationId?: string;
    to: string;
    kind: EmailTemplateKind;
    context: EmailRenderContext;
    subject?: string;
    attachIcs?: MeetingDetail;
    queue?: boolean;
  }) {
    if (!featureFlags.emailInvites) {
      throw new Error("Email invites are disabled");
    }
    if (!checkEmailRateLimit(options.userId, options.meetingId)) {
      throw new Error("Email rate limit exceeded");
    }

    const prefs = await this.getPreferences(options.userId);
    if (options.kind === "MEETING_INVITATION" && !prefs.receiveInvitations) {
      throw new Error("User has disabled invitation emails");
    }
    if ((options.kind === "MEETING_REMINDER" || options.kind === "MEETING_STARTING_SOON") && !prefs.receiveReminders) {
      throw new Error("User has disabled reminder emails");
    }

    const rendered = await renderEmailTemplate(options.kind, options.context, options.subject);
    const attachments = options.attachIcs
      ? [{ filename: generateIcsFilename(options.attachIcs), content: generateIcsContent(options.attachIcs, { method: "REQUEST" }) }]
      : undefined;

    const emailLog = await prisma.emailLog.create({
      data: {
        userId: options.userId,
        meetingId: options.meetingId,
        invitationId: options.invitationId,
        templateKind: options.kind,
        toEmail: options.to,
        subject: rendered.subject,
        status: "QUEUED",
      },
    });

    const delivery = await prisma.emailDelivery.create({
      data: { emailLogId: emailLog.id, status: "QUEUED" },
    });

    await logMeetingAudit(options.userId, "INVITE", emailLog.id, undefined, {
      kind: options.kind,
      to: options.to,
      meetingId: options.meetingId,
    });

    const payload = {
      to: options.to,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
      attachments,
      tags: [{ name: "template", value: options.kind }],
    };

    if (options.queue !== false) {
      emailQueue.enqueue(
        buildQueueJob(emailLog.id, payload, {
          userId: options.userId,
          meetingId: options.meetingId,
          invitationId: options.invitationId,
          templateKind: options.kind,
        }),
      );
    } else {
      const result = await sendEmailViaResend(payload);
      await updateDeliveryStatus(delivery.id, result.success ? "SENT" : "FAILED", {
        resendId: result.resendId ?? undefined,
        sentAt: result.success ? new Date() : undefined,
        lastError: result.error,
      });
    }

    return { emailLogId: emailLog.id, deliveryId: delivery.id };
  },

  async sendMeetingInvitation(userId: string, meeting: MeetingDetail, invitation: { id: string; email: string; token: string }) {
    const context = buildEmailRenderContext(meeting, { inviteToken: invitation.token });
    const result = await this.sendTemplatedEmail({
      userId,
      meetingId: meeting.id,
      invitationId: invitation.id,
      to: invitation.email,
      kind: "MEETING_INVITATION",
      context,
      attachIcs: meeting,
    });

    await prisma.invitationEmail.create({
      data: {
        invitationId: invitation.id,
        toEmail: invitation.email,
        subject: `Invitation: ${meeting.name}`,
        status: "SENT",
        sentAt: new Date(),
      },
    });

    await prisma.rSVP.upsert({
      where: { invitationId: invitation.id },
      create: {
        invitationId: invitation.id,
        meetingId: meeting.id,
        email: invitation.email,
        status: "PENDING",
      },
      update: {},
    });

    await logMeetingActivity(userId, meeting.id, "invitation_sent", `Emailed ${invitation.email}`);
    return result;
  },

  async sendMeetingReminder(userId: string, meeting: MeetingDetail, to: string) {
    const context = buildEmailRenderContext(meeting);
    return this.sendTemplatedEmail({
      userId,
      meetingId: meeting.id,
      to,
      kind: "MEETING_REMINDER",
      context,
    });
  },

  async sendMeetingCancellation(userId: string, meeting: MeetingDetail, to: string) {
    const context = buildEmailRenderContext(meeting);
    return this.sendTemplatedEmail({
      userId,
      meetingId: meeting.id,
      to,
      kind: "MEETING_CANCELLED",
      context,
      attachIcs: { ...meeting, status: "CANCELLED" },
    });
  },

  async sendMeetingReschedule(userId: string, meeting: MeetingDetail, to: string) {
    const context = buildEmailRenderContext(meeting);
    return this.sendTemplatedEmail({
      userId,
      meetingId: meeting.id,
      to,
      kind: "MEETING_RESCHEDULED",
      context,
      attachIcs: meeting,
    });
  },

  async listEmailLogs(meetingId: string, userId: string): Promise<EmailLogRecord[]> {
    const meeting = await prisma.meeting.findFirst({
      where: { id: meetingId, creatorId: userId, deletedAt: null },
    });
    if (!meeting) throw new Error("Meeting not found");

    const logs = await prisma.emailLog.findMany({
      where: { meetingId },
      include: { deliveries: true },
      orderBy: { createdAt: "desc" },
    });

    return logs.map((log) => ({
      id: log.id,
      templateKind: log.templateKind,
      toEmail: log.toEmail,
      subject: log.subject,
      status: log.status,
      meetingId: log.meetingId,
      invitationId: log.invitationId,
      createdAt: log.createdAt.toISOString(),
      deliveries: log.deliveries.map((d) => ({
        id: d.id,
        emailLogId: d.emailLogId,
        resendId: d.resendId,
        status: d.status,
        attempts: d.attempts,
        lastError: d.lastError,
        sentAt: d.sentAt?.toISOString() ?? null,
        deliveredAt: d.deliveredAt?.toISOString() ?? null,
        openedAt: d.openedAt?.toISOString() ?? null,
      })),
    }));
  },

  getGoogleCalendarUrl: buildGoogleCalendarUrl,
  getOutlookCalendarUrl: buildOutlookCalendarUrl,
};
