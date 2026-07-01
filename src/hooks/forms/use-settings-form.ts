"use client";

import { useZodForm } from "@/lib/forms";
import { settingsSchema, type SettingsFormValues } from "@/lib/validations";

const defaultValues: SettingsFormValues = {
  displayName: "",
  defaultCameraEnabled: true,
  defaultMicrophoneEnabled: true,
  emailNotifications: true,
  meetingReminders: true,
  backgroundBlur: false,
  theme: "system",
};

export function useSettingsForm(defaults?: Partial<SettingsFormValues>) {
  return useZodForm(settingsSchema, {
    defaultValues: { ...defaultValues, ...defaults },
  });
}
