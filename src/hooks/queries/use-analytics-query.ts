"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { queryKeys } from "@/lib/react-query/query-keys";
import type { DashboardAnalytics } from "@/types/dashboard.types";
import type { DashboardStats } from "@/types/dashboard.types";

export interface ExtendedUserProfile {
  id: string;
  walletAddress: string;
  displayName: string | null;
  profileImage: string | null;
  createdAt: string;
  updatedAt: string;
  totalMeetings: number;
  hoursInMeeting: number;
  participantsHosted: number;
  memberSince: string;
  workspace: string;
  role: string;
  network: string;
}

export function useDashboardAnalyticsQuery() {
  return useQuery({
    queryKey: queryKeys.analytics.dashboard(),
    queryFn: () => apiFetch<DashboardAnalytics>("/api/analytics/dashboard"),
    staleTime: 2 * 60 * 1000,
  });
}

export function useUserStatsQuery() {
  return useQuery({
    queryKey: queryKeys.analytics.stats(),
    queryFn: () => apiFetch<DashboardStats>("/api/analytics/stats"),
    staleTime: 2 * 60 * 1000,
  });
}

export function useProfileQuery(walletAddress?: string) {
  return useQuery({
    queryKey: queryKeys.profile.detail(walletAddress),
    queryFn: () => apiFetch<ExtendedUserProfile>("/api/profile"),
    enabled: !!walletAddress,
    staleTime: 5 * 60 * 1000,
  });
}
