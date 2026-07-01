import "server-only";

import type { ReminderJobKind } from "@prisma/client";

import { prisma } from "@/lib/db";
import { emailService } from "@/services/email.service";
import { meetingService } from "@/services/meeting.service";
import { DEFAULT_REMINDER_MINUTES } from "@/types/communication.types";

export const reminderService = {
  async scheduleMeetingReminders(
    meetingId: string,
    scheduledAt: Date,
    reminderMinutes: number[] = [...DEFAULT_REMINDER_MINUTES],
  ) {
    const jobs = [];
    for (const mins of reminderMinutes) {
      const remindAt = new Date(scheduledAt.getTime() - mins * 60 * 1000);
      if (remindAt <= new Date()) continue;

      const reminder = await prisma.meetingReminder.create({
        data: { meetingId, remindAt, channel: "email" },
      });

      const job = await prisma.reminderJob.create({
        data: {
          meetingId,
          reminderId: reminder.id,
          kind: "REMINDER",
          scheduledAt: remindAt,
        },
      });
      jobs.push(job);
    }
    return jobs;
  },

  async cancelReminders(meetingId: string) {
    await prisma.reminderJob.updateMany({
      where: { meetingId, status: "PENDING" },
      data: { status: "CANCELLED" },
    });
  },

  async processDueReminders(limit = 50) {
    const due = await prisma.reminderJob.findMany({
      where: {
        status: "PENDING",
        scheduledAt: { lte: new Date() },
      },
      take: limit,
      include: {
        meeting: {
          include: {
            invitations: { where: { email: { not: null }, deletedAt: null } },
          },
        },
        reminder: true,
      },
    });

    let processed = 0;
    for (const job of due) {
      await prisma.reminderJob.update({
        where: { id: job.id },
        data: { status: "PROCESSING", attempts: { increment: 1 } },
      });

      try {
        const meeting = await meetingService.findById(job.meeting.creatorId, job.meetingId);
        if (!meeting) throw new Error("Meeting not found");

        const recipients = new Set<string>();
        for (const inv of job.meeting.invitations) {
          if (inv.email) recipients.add(inv.email);
        }

        for (const email of recipients) {
          await emailService.sendMeetingReminder(job.meeting.creatorId, meeting, email);
        }

        if (job.reminderId) {
          await prisma.meetingReminder.update({
            where: { id: job.reminderId },
            data: { sentAt: new Date() },
          });
        }

        await prisma.reminderJob.update({
          where: { id: job.id },
          data: { status: "COMPLETED", sentAt: new Date() },
        });
        processed++;
      } catch (error) {
        await prisma.reminderJob.update({
          where: { id: job.id },
          data: {
            status: "FAILED",
            lastError: error instanceof Error ? error.message : "Reminder failed",
          },
        });
      }
    }

    return { processed, total: due.length };
  },

  async createJob(meetingId: string, kind: ReminderJobKind, scheduledAt: Date) {
    return prisma.reminderJob.create({
      data: { meetingId, kind, scheduledAt },
    });
  },
};
