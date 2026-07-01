"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { queryKeys } from "@/lib/react-query/query-keys";
import type { MeetingDetail } from "@/types/meeting.types";

export function useMeetingsQuery(filters: Record<string, unknown> = {}) {
  const filter = (filters.filter as string) ?? "all";
  return useQuery({
    queryKey: queryKeys.meetings.list(filters),
    queryFn: () => apiFetch<MeetingDetail[]>(`/api/meetings?filter=${filter}`),
    staleTime: 60 * 1000,
  });
}

export function useUpcomingMeetingsQuery() {
  return useQuery({
    queryKey: queryKeys.meetings.upcoming(),
    queryFn: () => apiFetch<MeetingDetail[]>("/api/meetings?filter=upcoming"),
    staleTime: 60 * 1000,
  });
}

export function usePastMeetingsQuery() {
  return useQuery({
    queryKey: [...queryKeys.meetings.all, "past"] as const,
    queryFn: () => apiFetch<MeetingDetail[]>("/api/meetings?filter=past"),
    staleTime: 60 * 1000,
  });
}

export function useMeetingHistoryQuery(page = 1) {
  return useQuery({
    queryKey: queryKeys.meetings.history(page),
    queryFn: () => apiFetch<MeetingDetail[]>(`/api/meetings?filter=past&page=${page}`),
    staleTime: 60 * 1000,
  });
}

export function useMeetingByCodeQuery(code: string) {
  return useQuery({
    queryKey: queryKeys.meetings.byCode(code),
    queryFn: () => apiFetch<MeetingDetail>(`/api/meetings?code=${code}`),
    enabled: !!code,
  });
}
