"use client";

import { useZodForm } from "@/lib/forms";
import { createMeetingBaseSchema, type CreateMeetingFormValues } from "@/lib/validations";

const defaultValues: CreateMeetingFormValues = {
  name: "",
  description: "",
  type: "instant",
  category: "",
  tags: [],
  language: "en",
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
  visibilityMode: "PUBLIC",
  maxParticipants: 50,
  durationMin: 60,
  emailReminder: true,
  pushReminder: true,
  sendCalendarInvite: false,
  saveAsDraft: false,
  security: {
    lobbyEnabled: true,
    waitingRoom: true,
    hostApproval: false,
    blockAnonymous: false,
    maxAttempts: 3,
    autoLock: false,
    autoEnd: false,
    expireMeeting: false,
  },
  permissions: {
    allowChat: true,
    allowScreenShare: true,
    allowCamera: true,
    allowMicrophone: true,
    allowRecording: false,
    allowAiSummary: true,
    allowAiTranscript: true,
    allowFileSharing: true,
    allowRename: true,
    allowEmojiReactions: true,
    allowRaiseHand: true,
    hostOnlyRecording: false,
    moderatorControls: true,
    muteOnEntry: false,
    cameraOffOnEntry: false,
    allowGuests: true,
  },
};

export function useCreateMeetingForm(defaults?: Partial<CreateMeetingFormValues>) {
  return useZodForm(createMeetingBaseSchema, {
    defaultValues: { ...defaultValues, ...defaults },
  });
}
