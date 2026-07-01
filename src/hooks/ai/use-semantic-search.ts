"use client";

import { useQuery } from "@tanstack/react-query";

export function useSemanticSearch(query: string, meetingId?: string) {
  return useQuery({
    queryKey: ["ai-search", query, meetingId],
    queryFn: async () => {
      const params = new URLSearchParams({ q: query });
      if (meetingId) params.set("meetingId", meetingId);
      const res = await fetch(`/api/ai/search?${params}`);
      if (!res.ok) throw new Error("Search failed");
      const payload = await res.json();
      return payload.data;
    },
    enabled: query.length >= 2,
  });
}
