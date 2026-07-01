"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getServerSession } from "@/lib/auth/get-session";
import {
  bulkMeetingActionSchema,
  createMeetingSchema,
  inviteMeetingSchema,
  joinMeetingSchema,
  meetingTemplateSchema,
  updateMeetingSchema,
} from "@/lib/validations/meeting.schema";
import { invitationService } from "@/services/invitation.service";
import { meetingService } from "@/services/meeting.service";
import { templateService } from "@/services/template.service";
import { generateIcsContent, generateIcsFilename } from "@/utils/ics-generator";
import { buildQrCodeUrl } from "@/utils/meeting-url";

async function requireUserId(): Promise<string> {
  const session = await getServerSession();
  if (!session) throw new Error("Unauthorized");
  return session.userId;
}

export async function createMeetingAction(raw: unknown) {
  const userId = await requireUserId();
  const input = createMeetingSchema.parse(raw);
  const meeting = await meetingService.create(userId, input);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/meetings");
  if (input.saveAsDraft) {
    return { success: true, meeting, redirect: `/dashboard/meetings/${meeting.id}` };
  }
  return { success: true, meeting, redirect: `/dashboard/meetings/${meeting.id}` };
}

export async function updateMeetingAction(meetingId: string, raw: unknown) {
  const userId = await requireUserId();
  const input = updateMeetingSchema.parse(raw);
  const meeting = await meetingService.update(userId, meetingId, input);
  revalidatePath(`/dashboard/meetings/${meetingId}`);
  revalidatePath("/dashboard/meetings");
  return { success: true, meeting };
}

export async function deleteMeetingAction(meetingId: string) {
  const userId = await requireUserId();
  await meetingService.softDelete(userId, meetingId);
  revalidatePath("/dashboard/meetings");
  return { success: true };
}

export async function duplicateMeetingAction(meetingId: string) {
  const userId = await requireUserId();
  const meeting = await meetingService.duplicate(userId, meetingId);
  revalidatePath("/dashboard/meetings");
  return { success: true, meeting };
}

export async function cancelMeetingAction(meetingId: string) {
  const userId = await requireUserId();
  const meeting = await meetingService.cancel(userId, meetingId);
  revalidatePath(`/dashboard/meetings/${meetingId}`);
  return { success: true, meeting };
}

export async function archiveMeetingAction(meetingId: string) {
  const userId = await requireUserId();
  const meeting = await meetingService.archive(userId, meetingId);
  revalidatePath(`/dashboard/meetings/${meetingId}`);
  return { success: true, meeting };
}

export async function restoreMeetingAction(meetingId: string) {
  const userId = await requireUserId();
  const meeting = await meetingService.restore(userId, meetingId);
  revalidatePath(`/dashboard/meetings/${meetingId}`);
  return { success: true, meeting };
}

export async function publishDraftAction(meetingId: string) {
  const userId = await requireUserId();
  const meeting = await meetingService.publishDraft(userId, meetingId);
  revalidatePath(`/dashboard/meetings/${meetingId}`);
  return { success: true, meeting };
}

export async function bulkMeetingAction(raw: unknown) {
  const userId = await requireUserId();
  const input = bulkMeetingActionSchema.parse(raw);
  const count = await meetingService.bulkAction(userId, input);
  revalidatePath("/dashboard/meetings");
  return { success: true, count };
}

export async function toggleFavoriteAction(meetingId: string) {
  const userId = await requireUserId();
  const isFavorite = await meetingService.toggleFavorite(userId, meetingId);
  revalidatePath(`/dashboard/meetings/${meetingId}`);
  return { success: true, isFavorite };
}

export async function togglePinAction(meetingId: string) {
  const userId = await requireUserId();
  const isPinned = await meetingService.togglePin(userId, meetingId);
  revalidatePath(`/dashboard/meetings/${meetingId}`);
  return { success: true, isPinned };
}

export async function joinMeetingAction(raw: unknown) {
  const session = await getServerSession();
  if (!session) throw new Error("Unauthorized");
  const input = joinMeetingSchema.parse(raw);
  const result = await meetingService.validateJoin(session.userId, input.code, input.password);
  redirect(`/meeting/${result.meeting.code}`);
}

export async function inviteToMeetingAction(raw: unknown) {
  const userId = await requireUserId();
  const input = inviteMeetingSchema.parse(raw);
  const invitations = await invitationService.createInvites(userId, input.meetingId, {
    emails: input.emails,
    walletAddresses: input.walletAddresses,
    message: input.message,
    expiresAt: input.expiresAt,
  });
  revalidatePath(`/dashboard/meetings/${input.meetingId}`);
  return { success: true, invitations };
}

export async function generateIcsAction(meetingId: string) {
  const userId = await requireUserId();
  const meeting = await meetingService.findById(userId, meetingId);
  if (!meeting) throw new Error("Meeting not found");
  const content = generateIcsContent(meeting);
  const filename = generateIcsFilename(meeting);
  return { success: true, content, filename };
}

export async function generateQrAction(meetingId: string) {
  const userId = await requireUserId();
  const meeting = await meetingService.findById(userId, meetingId);
  if (!meeting) throw new Error("Meeting not found");
  const url = meeting.vanityUrl ?? meeting.meetingUrl;
  return { success: true, qrUrl: buildQrCodeUrl(url), targetUrl: url };
}

export async function createTemplateAction(raw: unknown) {
  const userId = await requireUserId();
  const input = meetingTemplateSchema.parse(raw);
  const template = await templateService.create(userId, input);
  revalidatePath("/dashboard/meetings/templates");
  return { success: true, template };
}

export async function updateTemplateAction(templateId: string, raw: unknown) {
  const userId = await requireUserId();
  const input = meetingTemplateSchema.partial().parse(raw);
  const template = await templateService.update(userId, templateId, input);
  revalidatePath("/dashboard/meetings/templates");
  return { success: true, template };
}

export async function deleteTemplateAction(templateId: string) {
  const userId = await requireUserId();
  await templateService.delete(userId, templateId);
  revalidatePath("/dashboard/meetings/templates");
  return { success: true };
}

export async function duplicateTemplateAction(templateId: string) {
  const userId = await requireUserId();
  const template = await templateService.duplicate(userId, templateId);
  revalidatePath("/dashboard/meetings/templates");
  return { success: true, template };
}

export async function favoriteTemplateAction(templateId: string) {
  const userId = await requireUserId();
  const isFavorite = await templateService.toggleFavorite(userId, templateId);
  revalidatePath("/dashboard/meetings/templates");
  return { success: true, isFavorite };
}

export async function getMeetingAction(meetingId: string) {
  const userId = await requireUserId();
  const meeting = await meetingService.findById(userId, meetingId);
  if (!meeting) throw new Error("Meeting not found");
  return meeting;
}

export async function getMeetingByCodeAction(code: string) {
  const session = await getServerSession();
  const meeting = await meetingService.findByCode(code, session?.userId);
  if (!meeting) throw new Error("Meeting not found");
  return meeting;
}
