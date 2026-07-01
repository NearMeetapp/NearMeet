import { z } from "zod";

export const meetingTypeSchema = z.enum([
  "instant",
  "scheduled",
  "recurring",
  "personal",
  "template",
  "draft",
]);

export const visibilityModeSchema = z.enum([
  "PUBLIC",
  "PRIVATE",
  "WORKSPACE",
  "PASSWORD",
  "INVITE_ONLY",
  "WALLET_ONLY",
  "TOKEN_GATED",
]);

export const recurrenceSchema = z
  .enum(["daily", "weekly", "biweekly", "monthly", "custom"])
  .optional();

const securitySchema = z
  .object({
    lobbyEnabled: z.boolean().default(true),
    waitingRoom: z.boolean().default(true),
    hostApproval: z.boolean().default(false),
    blockAnonymous: z.boolean().default(false),
    maxAttempts: z.coerce.number().int().min(1).max(10).default(3),
    autoLock: z.boolean().default(false),
    autoEnd: z.boolean().default(false),
    expireMeeting: z.boolean().default(false),
    expiresAt: z.coerce.date().optional(),
  })
  .optional();

const permissionsSchema = z
  .object({
    allowChat: z.boolean().default(true),
    allowScreenShare: z.boolean().default(true),
    allowCamera: z.boolean().default(true),
    allowMicrophone: z.boolean().default(true),
    allowRecording: z.boolean().default(false),
    allowAiSummary: z.boolean().default(true),
    allowAiTranscript: z.boolean().default(true),
    allowFileSharing: z.boolean().default(true),
    allowRename: z.boolean().default(true),
    allowEmojiReactions: z.boolean().default(true),
    allowRaiseHand: z.boolean().default(true),
    hostOnlyRecording: z.boolean().default(false),
    moderatorControls: z.boolean().default(true),
    muteOnEntry: z.boolean().default(false),
    cameraOffOnEntry: z.boolean().default(false),
    allowGuests: z.boolean().default(true),
  })
  .optional();

export const createMeetingBaseSchema = z.object({
    name: z.string().min(1, "Meeting title is required").max(100),
    description: z.string().max(2000).optional(),
    type: meetingTypeSchema.default("instant"),
    category: z.string().max(50).optional(),
    tags: z.array(z.string().max(30)).max(10).optional(),
    language: z.string().max(10).default("en"),
    timezone: z.string().max(64).default("UTC"),
    workspaceId: z.string().uuid().optional(),
    theme: z.string().max(32).optional(),
    imageUrl: z.string().url().optional().or(z.literal("")),
    vanitySlug: z
      .string()
      .regex(/^[a-z0-9-]+$/, "Vanity URL must be lowercase alphanumeric with hyphens")
      .min(3)
      .max(48)
      .optional()
      .or(z.literal("")),
    templateId: z.string().optional(),
    visibilityMode: visibilityModeSchema.default("PUBLIC"),
    password: z.string().min(4).max(32).optional().or(z.literal("")),
    maxParticipants: z.coerce.number().int().min(2).max(1000).default(50),
    durationMin: z.coerce.number().int().min(5).max(480).default(60),
    scheduledAt: z.coerce.date().optional(),
    recurrence: recurrenceSchema,
    recurrenceInterval: z.coerce.number().int().min(1).max(52).optional(),
    daysOfWeek: z.array(z.coerce.number().int().min(0).max(6)).optional(),
    recurrenceEndDate: z.coerce.date().optional(),
    recurrenceOccurrences: z.coerce.number().int().min(1).max(365).optional(),
    expiresAt: z.coerce.date().optional(),
    reminderMinutes: z.array(z.coerce.number().int().min(1).max(10080)).optional(),
    emailReminder: z.boolean().default(true),
    pushReminder: z.boolean().default(true),
    sendCalendarInvite: z.boolean().default(false),
    saveAsDraft: z.boolean().default(false),
    security: securitySchema,
    permissions: permissionsSchema,
  });

function applyCreateMeetingRefinements<T extends z.ZodTypeAny>(schema: T) {
  return schema.superRefine((data, ctx) => {
    const d = data as z.infer<typeof createMeetingBaseSchema>;
    if ((d.type === "scheduled" || d.type === "recurring") && !d.scheduledAt && !d.saveAsDraft) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Scheduled time is required",
        path: ["scheduledAt"],
      });
    }
    if (d.type === "recurring" && !d.recurrence && !d.saveAsDraft) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Recurrence pattern is required",
        path: ["recurrence"],
      });
    }
    if (d.visibilityMode === "PASSWORD" && !d.password && !d.saveAsDraft) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Password is required for password-protected meetings",
        path: ["password"],
      });
    }
    if (d.scheduledAt && d.scheduledAt < new Date()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Scheduled time must be in the future",
        path: ["scheduledAt"],
      });
    }
  });
}

export const createMeetingSchema = applyCreateMeetingRefinements(createMeetingBaseSchema);

export const updateMeetingSchema = createMeetingBaseSchema.partial().extend({
  version: z.coerce.number().int().min(1).optional(),
});

export const joinMeetingSchema = z.object({
  code: z
    .string()
    .min(1, "Meeting code is required")
    .transform((v) => v.trim().toUpperCase())
    .refine((v) => /^[A-Z2-9]{5}-[A-Z2-9]{4}$/.test(v), "Invalid meeting code format"),
  password: z.string().optional(),
});

export const inviteMeetingSchema = z.object({
  meetingId: z.string().uuid(),
  emails: z.array(z.string().email()).optional(),
  walletAddresses: z.array(z.string().min(2)).optional(),
  message: z.string().max(500).optional(),
  expiresAt: z.coerce.date().optional(),
});

export const meetingTemplateSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  icon: z.string().max(32).optional(),
  durationMin: z.coerce.number().int().min(5).max(480).default(60),
  maxParticipants: z.coerce.number().int().min(2).max(1000).default(50),
  settings: z.record(z.string(), z.unknown()).default({}),
  isFavorite: z.boolean().default(false),
});

export const bulkMeetingActionSchema = z.object({
  meetingIds: z.array(z.string().uuid()).min(1).max(50),
  action: z.enum(["delete", "archive", "restore", "cancel"]),
});

export type CreateMeetingFormValues = z.infer<typeof createMeetingSchema>;
export type UpdateMeetingFormValues = z.infer<typeof updateMeetingSchema>;
export type JoinMeetingFormValues = z.infer<typeof joinMeetingSchema>;
export type InviteMeetingFormValues = z.infer<typeof inviteMeetingSchema>;
export type MeetingTemplateFormValues = z.infer<typeof meetingTemplateSchema>;
