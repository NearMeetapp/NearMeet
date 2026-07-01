"use client";

import { useQuery } from "@tanstack/react-query";

export function useTranscript(meetingId: string) {
  return useQuery({
    queryKey: ["ai-transcript", meetingId],
    queryFn: async () => {
      const res = await fetch(`/api/ai/transcript?meetingId=${meetingId}`);
      if (!res.ok) throw new Error("Failed to load transcript");
      const payload = await res.json();
      return payload.data as Array<{
        id: string;
        speakerLabel: string;
        content: string;
        startMs: number;
        endMs: number;
      }>;
    },
    enabled: !!meetingId,
  });
}
