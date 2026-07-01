"use client";

import { useZodForm } from "@/lib/forms";
import { inviteByEmailSchema, type InviteByEmailFormValues } from "@/lib/validations";

const defaultValues: InviteByEmailFormValues = {
  emails: [],
  message: "",
  sendCalendarInvite: true,
};

export function useInviteForm(defaults?: Partial<InviteByEmailFormValues>) {
  return useZodForm(inviteByEmailSchema, {
    defaultValues: { ...defaultValues, ...defaults },
  });
}
