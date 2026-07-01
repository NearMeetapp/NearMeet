"use client";

import { useMutation } from "@tanstack/react-query";

import { sendReminderAction, updateReminderAction } from "@/actions/communication.actions";

export function useReminder(meetingId: string) {
  const sendReminder = useMutation({
    mutationFn: (emails: string[]) => sendReminderAction({ meetingId, emails }),
  });

  const updateReminders = useMutation({
    mutationFn: (reminderMinutes: number[]) => updateReminderAction(meetingId, reminderMinutes),
  });

  return { sendReminder, updateReminders };
}
