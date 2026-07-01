"use client";

import { useMutation } from "@tanstack/react-query";

import {
  generateGoogleCalendarAction,
  generateICSAction,
  generateOutlookCalendarAction,
} from "@/actions/communication.actions";

export function useCalendar(meetingId: string) {
  const exportIcs = useMutation({
    mutationFn: () => generateICSAction(meetingId),
  });

  const openGoogle = useMutation({
    mutationFn: async () => {
      const result = await generateGoogleCalendarAction(meetingId);
      window.open(result.url, "_blank", "noopener,noreferrer");
      return result;
    },
  });

  const openOutlook = useMutation({
    mutationFn: async () => {
      const result = await generateOutlookCalendarAction(meetingId);
      window.open(result.url, "_blank", "noopener,noreferrer");
      return result;
    },
  });

  const downloadApple = () => {
    window.location.href = `/api/calendar/apple?meetingId=${meetingId}`;
  };

  return { exportIcs, openGoogle, openOutlook, downloadApple };
}
