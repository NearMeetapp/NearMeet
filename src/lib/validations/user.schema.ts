import { z } from "zod";

export const profileSchema = z.object({
  displayName: z
    .string()
    .min(2, "Display name must be at least 2 characters")
    .max(50, "Display name must be under 50 characters"),
  profileImage: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

export const settingsSchema = z.object({
  displayName: z.string().min(2).max(50),
  defaultCameraEnabled: z.boolean().default(true),
  defaultMicrophoneEnabled: z.boolean().default(true),
  defaultSpeakerId: z.string().optional(),
  emailNotifications: z.boolean().default(true),
  meetingReminders: z.boolean().default(true),
  backgroundBlur: z.boolean().default(false),
  theme: z.enum(["light", "dark", "system"]).default("system"),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
export type SettingsFormValues = z.infer<typeof settingsSchema>;
