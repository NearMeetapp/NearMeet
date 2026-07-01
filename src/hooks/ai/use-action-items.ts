"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useActionItems(meetingId: string) {
  return useQuery({
    queryKey: ["ai-action-items", meetingId],
    queryFn: async () => {
      const res = await fetch(`/api/ai/action-items?meetingId=${meetingId}`);
      if (!res.ok) throw new Error("Failed to load action items");
      const payload = await res.json();
      return payload.data;
    },
    enabled: !!meetingId,
  });
}

export function useGenerateActionItems(meetingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/ai/action-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meetingId }),
      });
      if (!res.ok) throw new Error("Failed to generate action items");
      return res.json();
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["ai-action-items", meetingId] });
    },
  });
}
