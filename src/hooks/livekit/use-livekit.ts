"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { GenerateTokenInput } from "@/lib/validations/livekit.schema";
import type { LiveKitHealthStatus, LiveKitTokenResult } from "@/types/livekit.types";

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const json = await response.json();
  if (!response.ok) throw new Error(json.error ?? "Request failed");
  return json.data as T;
}

export function useLiveKitToken() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: GenerateTokenInput) =>
      fetchJson<LiveKitTokenResult>("/api/livekit/token", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["livekit", "room", variables.meetingId] });
    },
  });
}

export function useLiveKitRoom(meetingId: string | null) {
  return useQuery({
    queryKey: ["livekit", "room", meetingId],
    queryFn: () =>
      fetchJson(`/api/livekit/room?meetingId=${encodeURIComponent(meetingId!)}`),
    enabled: !!meetingId,
    staleTime: 30_000,
  });
}

export function useLiveKitParticipants(meetingId: string | null) {
  return useQuery({
    queryKey: ["livekit", "participants", meetingId],
    queryFn: () =>
      fetchJson(`/api/livekit/participants?meetingId=${encodeURIComponent(meetingId!)}`),
    enabled: !!meetingId,
    staleTime: 10_000,
    refetchInterval: 15_000,
  });
}

export function useLiveKitHealth() {
  return useQuery({
    queryKey: ["livekit", "health"],
    queryFn: () => fetchJson<LiveKitHealthStatus>("/api/livekit/health"),
    staleTime: 15_000,
    refetchInterval: 30_000,
  });
}

export function useLiveKitRoomMutations(meetingId: string) {
  const queryClient = useQueryClient();
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["livekit", "room", meetingId] });
    queryClient.invalidateQueries({ queryKey: ["livekit", "participants", meetingId] });
  };

  const createRoom = useMutation({
    mutationFn: () =>
      fetchJson("/api/livekit/room", {
        method: "POST",
        body: JSON.stringify({ meetingId }),
      }),
    onSuccess: invalidate,
  });

  const lockRoom = useMutation({
    mutationFn: () =>
      fetchJson("/api/livekit/room/lock", {
        method: "POST",
        body: JSON.stringify({ meetingId }),
      }),
    onSuccess: invalidate,
  });

  const unlockRoom = useMutation({
    mutationFn: () =>
      fetchJson("/api/livekit/room/unlock", {
        method: "POST",
        body: JSON.stringify({ meetingId }),
      }),
    onSuccess: invalidate,
  });

  const closeRoom = useMutation({
    mutationFn: () =>
      fetch(`/api/livekit/room?meetingId=${encodeURIComponent(meetingId)}`, {
        method: "DELETE",
      }).then(async (res) => {
        if (!res.ok) {
          const json = await res.json();
          throw new Error(json.error ?? "Failed to close room");
        }
      }),
    onSuccess: invalidate,
  });

  return { createRoom, lockRoom, unlockRoom, closeRoom };
}
