import { z } from "zod";

export const liveKitParticipantRoleSchema = z.enum([
  "HOST",
  "MODERATOR",
  "PARTICIPANT",
  "VIEWER",
  "GUEST",
]);

export const liveKitRecordingModeSchema = z.enum([
  "composite",
  "participant",
  "track",
  "audio_only",
  "video_only",
  "screen_share",
]);

export const generateTokenSchema = z.object({
  meetingId: z.string().uuid(),
  role: liveKitParticipantRoleSchema.default("PARTICIPANT"),
  displayName: z.string().min(1).max(100).optional(),
});

export const createLiveKitRoomSchema = z.object({
  meetingId: z.string().uuid(),
  maxParticipants: z.coerce.number().int().min(2).max(1000).optional(),
  emptyTimeout: z.coerce.number().int().min(60).max(3600).optional(),
  waitingRoomEnabled: z.boolean().optional(),
});

export const liveKitRoomQuerySchema = z.object({
  meetingId: z.string().uuid(),
});

export const liveKitParticipantActionSchema = z.object({
  meetingId: z.string().uuid(),
  identity: z.string().min(1),
});

export const liveKitMuteParticipantSchema = liveKitParticipantActionSchema.extend({
  trackSid: z.string().min(1),
  muted: z.boolean(),
});

export const liveKitPromoteParticipantSchema = liveKitParticipantActionSchema.extend({
  role: liveKitParticipantRoleSchema,
});

export const liveKitTransferHostSchema = liveKitParticipantActionSchema;

export const liveKitStartRecordingSchema = z.object({
  meetingId: z.string().uuid(),
  mode: liveKitRecordingModeSchema.default("composite"),
  participantIdentity: z.string().optional(),
  trackId: z.string().optional(),
});

export const liveKitStopRecordingSchema = z.object({
  meetingId: z.string().uuid(),
  egressId: z.string().min(1),
});

export const liveKitUpdateRoomSchema = z.object({
  meetingId: z.string().uuid(),
  metadata: z.record(z.unknown()).optional(),
  maxParticipants: z.coerce.number().int().min(2).max(1000).optional(),
});

export type GenerateTokenInput = z.infer<typeof generateTokenSchema>;
export type CreateLiveKitRoomInput = z.infer<typeof createLiveKitRoomSchema>;
export type LiveKitStartRecordingInput = z.infer<typeof liveKitStartRecordingSchema>;
export type LiveKitStopRecordingInput = z.infer<typeof liveKitStopRecordingSchema>;
