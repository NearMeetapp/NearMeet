"use client";

import { useQuery } from "@tanstack/react-query";

export function useAIUsage() {
  return useQuery({
    queryKey: ["ai-usage"],
    queryFn: async () => {
      const res = await fetch("/api/ai/usage");
      if (!res.ok) throw new Error("Failed to load AI usage");
      const payload = await res.json();
      return payload.data;
    },
  });
}
