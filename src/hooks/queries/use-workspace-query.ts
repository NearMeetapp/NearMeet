"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { queryKeys } from "@/lib/react-query/query-keys";
import type { WorkspaceInfo } from "@/types/dashboard.types";

export function useWorkspaceQuery() {
  return useQuery({
    queryKey: [...queryKeys.profile.all, "workspace"] as const,
    queryFn: () => apiFetch<WorkspaceInfo>("/api/workspace"),
    staleTime: 5 * 60 * 1000,
  });
}
