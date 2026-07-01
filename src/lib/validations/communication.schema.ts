import { z } from "zod";

export const sendEmailSchema = z.object({
  meetingId: z.string().uuid(),
  emails: z.array(z.string().email()).min(1),
  message: z.string().max(2000).optional(),
});

export const sendReminderSchema = z.object({
  meetingId: z.string().uuid(),
  emails: z.array(z.string().email()).min(1),
});

export const rsvpUpdateSchema = z.object({
  invitationId: z.string().uuid(),
  status: z.enum(["PENDING", "ACCEPTED", "MAYBE", "DECLINED"]),
});

export const emailPreferencesSchema = z.object({
  receiveInvitations: z.boolean().optional(),
  receiveReminders: z.boolean().optional(),
  reminderMinutes: z.array(z.number().int().positive()).optional(),
  timezone: z.string().optional(),
  calendarProvider: z.enum(["GOOGLE", "OUTLOOK", "APPLE", "ICS", "NONE"]).optional(),
  digestEmails: z.boolean().optional(),
  marketingEmails: z.boolean().optional(),
});

export const rsvpTokenSchema = z.object({
  token: z.string().min(1),
  response: z.enum(["ACCEPTED", "MAYBE", "DECLINED"]),
});
