"use client";

import { useZodForm } from "@/lib/forms";
import { joinMeetingSchema, type JoinMeetingFormValues } from "@/lib/validations";

const defaultValues: JoinMeetingFormValues = {
  code: "",
  password: "",
};

export function useJoinMeetingForm(defaults?: Partial<JoinMeetingFormValues>) {
  return useZodForm(joinMeetingSchema, {
    defaultValues: { ...defaultValues, ...defaults },
  });
}
