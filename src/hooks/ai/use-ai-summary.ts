"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useAISummary(meetingId: string) {
  return useQuery({
    queryKey: ["ai-summary", meetingId],
    queryFn: async () => {
      const res = await fetch(`/api/ai/summary?meetingId=${meetingId}`);
      if (!res.ok) throw new Error("Failed to load summary");
      const payload = await res.json();
      return payload.data;
    },
    enabled: !!meetingId,
  });
}

export function useGenerateSummary(meetingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/ai/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meetingId }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed to generate summary");
      }
      return res.json();
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["ai-summary", meetingId] });
    },
  });
}
