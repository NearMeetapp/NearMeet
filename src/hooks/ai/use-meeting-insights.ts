"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useMeetingInsights(meetingId: string) {
  return useQuery({
    queryKey: ["ai-insights", meetingId],
    queryFn: async () => {
      const res = await fetch(`/api/ai/insights?meetingId=${meetingId}`);
      if (!res.ok) throw new Error("Failed to load insights");
      const payload = await res.json();
      return payload.data;
    },
    enabled: !!meetingId,
  });
}

export function useGenerateInsights(meetingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/ai/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meetingId }),
      });
      if (!res.ok) throw new Error("Failed to generate insights");
      return res.json();
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["ai-insights", meetingId] });
    },
  });
}
