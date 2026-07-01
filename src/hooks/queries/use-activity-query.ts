"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { queryKeys } from "@/lib/react-query/query-keys";
import type { ActivityItem } from "@/types/dashboard.types";

export function useActivityQuery(limit = 20) {
  return useQuery({
    queryKey: [...queryKeys.analytics.all, "activity", limit] as const,
    queryFn: () => apiFetch<ActivityItem[]>(`/api/activity?limit=${limit}`),
    staleTime: 60 * 1000,
  });
}
