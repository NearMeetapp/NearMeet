"use client";

import { useZodForm } from "@/lib/forms";
import { profileSchema, type ProfileFormValues } from "@/lib/validations";

export function useProfileForm(defaults?: Partial<ProfileFormValues>) {
  return useZodForm(profileSchema, {
    defaultValues: {
      displayName: "",
      profileImage: "",
      ...defaults,
    },
  });
}
