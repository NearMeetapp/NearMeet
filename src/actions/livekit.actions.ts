"use server";

import { revalidatePath } from "next/cache";

import { getServerSession } from "@/lib/auth/get-session";
import { livekitService } from "@/services/livekit.service";
import {
  createLiveKitRoomSchema,
  generateTokenSchema,
  liveKitPromoteParticipantSchema,
  liveKitRoomQuerySchema,
  liveKitStartRecordingSchema,
  liveKitStopRecordingSchema,
} from "@/lib/validations/livekit.schema";

async function requireUserId(): Promise<string> {
  const session = await getServerSession();
  if (!session) throw new Error("Unauthorized");
  return session.userId;
}

export async function createLiveKitRoomAction(raw: unknown) {
  const userId = await requireUserId();
  const input = createLiveKitRoomSchema.parse(raw);
  const room = await livekitService.createRoom(userId, input);
  revalidatePath(`/dashboard/meetings/${input.meetingId}`);
  return { data: room };
}

export async function deleteLiveKitRoomAction(raw: unknown) {
  const userId = await requireUserId();
  const { meetingId } = liveKitRoomQuerySchema.parse(raw);
  await livekitService.deleteRoom(userId, meetingId);
  revalidatePath(`/dashboard/meetings/${meetingId}`);
  return { success: true };
}

export async function closeLiveKitRoomAction(raw: unknown) {
  const userId = await requireUserId();
  const { meetingId } = liveKitRoomQuerySchema.parse(raw);
  await livekitService.closeRoom(userId, meetingId);
  revalidatePath(`/dashboard/meetings/${meetingId}`);
  return { success: true };
}

export async function lockLiveKitRoomAction(raw: unknown) {
  const userId = await requireUserId();
  const { meetingId } = liveKitRoomQuerySchema.parse(raw);
  const room = await livekitService.lockRoom(userId, meetingId);
  return { data: room };
}

export async function unlockLiveKitRoomAction(raw: unknown) {
  const userId = await requireUserId();
  const { meetingId } = liveKitRoomQuerySchema.parse(raw);
  const room = await livekitService.unlockRoom(userId, meetingId);
  return { data: room };
}

export async function generateParticipantTokenAction(raw: unknown) {
  const userId = await requireUserId();
  const input = generateTokenSchema.parse(raw);
  const token = await livekitService.generateToken(userId, input);
  return { data: token };
}

export async function generateHostTokenAction(raw: unknown) {
  const userId = await requireUserId();
  const input = generateTokenSchema.parse({ ...(raw as object), role: "HOST" });
  const token = await livekitService.generateToken(userId, input);
  return { data: token };
}

export async function generateViewerTokenAction(raw: unknown) {
  const userId = await requireUserId();
  const input = generateTokenSchema.parse({ ...(raw as object), role: "VIEWER" });
  const token = await livekitService.generateToken(userId, input);
  return { data: token };
}

export async function startLiveKitRecordingAction(raw: unknown) {
  const userId = await requireUserId();
  const input = liveKitStartRecordingSchema.parse(raw);
  const result = await livekitService.startRecording(userId, input);
  return { data: result };
}

export async function stopLiveKitRecordingAction(raw: unknown) {
  const userId = await requireUserId();
  const input = liveKitStopRecordingSchema.parse(raw);
  const result = await livekitService.stopRecording(userId, input);
  return { data: result };
}

export async function promoteLiveKitParticipantAction(raw: unknown) {
  const userId = await requireUserId();
  const input = liveKitPromoteParticipantSchema.parse(raw);
  const participant = await livekitService.promoteParticipant(
    userId,
    input.meetingId,
    input.identity,
    input.role,
  );
  return { data: participant };
}
