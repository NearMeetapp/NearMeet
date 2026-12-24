"use client";

import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/hooks/use-auth";
import { useLiveKitToken } from "@/hooks/livekit/use-livekit";
import { LOADING_STAGE_DELAY_MS } from "@/lib/meeting-room/constants";
import { createMeetingRoomError, mapErrorToMeetingRoomError } from "@/lib/meeting-room/errors";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import type { MeetingDetail } from "@/types/meeting.types";
import type { MeetingLoadingStage, MeetingRoomContext } from "@/types/meeting-room.types";
import { meetingRequiresLobby } from "@/lib/meetings/lobby";
import { useMeetingStore } from "@/stores/meeting.store";
import { isValidMeetingCode, normalizeMeetingCode } from "@/utils/meeting-code";

async function fetchMeetingByCode(code: string): Promise<MeetingDetail> {
  const response = await fetch(`/api/meetings?code=${encodeURIComponent(code)}`, {
    credentials: "include",
  });
  const json = await response.json();
  if (!response.ok) {
    throw new Error(json.error ?? "Meeting not found");
  }
  return json.data as MeetingDetail;
}

async function fetchMeetingById(meetingId: string): Promise<MeetingDetail> {
  const response = await fetch(`/api/meetings/${encodeURIComponent(meetingId)}`, {
    credentials: "include",
  });
  const json = await response.json();
  if (!response.ok) {
    throw new Error(json.error ?? "Meeting not found");
  }
  return json.data as MeetingDetail;
}

const MEETING_UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function fetchMeetingByParam(param: string): Promise<MeetingDetail> {
  if (MEETING_UUID_PATTERN.test(param)) {
    return fetchMeetingById(param);
  }
  const code = normalizeMeetingCode(param);
  if (!isValidMeetingCode(code)) {
    throw createMeetingRoomError("NOT_FOUND");
  }
  return fetchMeetingByCode(code);
}

function validateMeetingAccess(meeting: MeetingDetail, isAuthenticated: boolean): void {
  if (meeting.status === "CANCELLED" || meeting.status === "ARCHIVED") {
    throw createMeetingRoomError("DELETED");
  }
  if (meeting.status === "ENDED") {
    throw createMeetingRoomError("EXPIRED");
  }
  if (meeting.expiresAt && new Date(meeting.expiresAt) < new Date()) {
    throw createMeetingRoomError("EXPIRED");
  }
  if (meeting.visibilityMode === "WALLET_ONLY" && !isAuthenticated) {
    throw createMeetingRoomError("WALLET_REQUIRED");
  }
  if (meeting.passwordProtected) {
    throw createMeetingRoomError("PASSWORD_REQUIRED");
  }
  const activeStatuses = ["WAITING", "ACTIVE", "SCHEDULED"];
  if (!activeStatuses.includes(meeting.status)) {
    throw createMeetingRoomError("ROOM_CLOSED");
  }
}

function delayStage(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function useRoomInitialization(meetingIdParam: string) {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, session } = useAuth();
  const tokenMutation = useLiveKitToken();
  const setLoadingStage = useMeetingRoomStore((s) => s.setLoadingStage);
  const setMeetingMeta = useMeetingRoomStore((s) => s.setMeetingMeta);
  const setError = useMeetingRoomStore((s) => s.setError);
  const setLifecycleState = useMeetingRoomStore((s) => s.setLifecycleState);
  const abortRef = useRef<AbortController | null>(null);

  const runStage = useCallback(
    async (stage: MeetingLoadingStage) => {
      setLoadingStage(stage);
      await delayStage(LOADING_STAGE_DELAY_MS);
    },
    [setLoadingStage],
  );

  const initialize = useCallback(async (): Promise<MeetingRoomContext | null> => {
    if (authLoading) return null;

    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setError(null);
    setLifecycleState("connecting");

    try {
      await runStage("checking_meeting");

      await runStage("checking_wallet");

      if (!isAuthenticated) {
        const joinCode = MEETING_UUID_PATTERN.test(meetingIdParam)
          ? meetingIdParam
          : normalizeMeetingCode(meetingIdParam);
        router.push(`/join-meeting?code=${encodeURIComponent(joinCode)}`);
        return null;
      }

      const meeting = await fetchMeetingByParam(meetingIdParam);
      validateMeetingAccess(meeting, isAuthenticated);

      const hostBySession =
        !!session?.userId &&
        (meeting.creatorId === session.userId || meeting.hostWallet === session.walletAddress);

      setMeetingMeta({
        meetingId: meeting.id,
        meetingCode: meeting.code,
        meetingTitle: meeting.name,
        meetingStatus: meeting.status,
        isLocked: meeting.metadata?.autoLock ?? false,
      });

      await runStage("generating_token");
      const token = await tokenMutation.mutateAsync({
        meetingId: meeting.id,
        role: hostBySession ? "HOST" : "PARTICIPANT",
        displayName: session?.displayName ?? undefined,
      });

      const isHost = hostBySession || token.role === "HOST" || token.role === "MODERATOR";
      const requiresLobby = !isHost && meetingRequiresLobby(meeting.settings);

      useMeetingStore.getState().setMeeting({
        meetingId: meeting.id,
        meetingCode: meeting.code,
        meetingName: meeting.name,
        isHost,
        lobbyEnabled: meetingRequiresLobby(meeting.settings),
        status: "connecting",
      });

      await runStage("preparing_devices");
      await runStage("connecting");
      await runStage("joining_room");

      return { meeting, token, isHost, requiresLobby };
    } catch (error) {
      const roomError = mapErrorToMeetingRoomError(error);
      setError(roomError);
      setLifecycleState("disconnected");
      setLoadingStage(null);
      return null;
    }
  }, [
    meetingIdParam,
    authLoading,
    isAuthenticated,
    session,
    tokenMutation,
    runStage,
    setError,
    setLifecycleState,
    setLoadingStage,
    setMeetingMeta,
    router,
  ]);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setLoadingStage(null);
    setLifecycleState("left");
    router.push("/dashboard");
  }, [router, setLifecycleState, setLoadingStage]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  return {
    initialize,
    cancel,
    isInitializing: tokenMutation.isPending,
  };
}

export function useMeetingDuration() {
  const joinedAt = useMeetingRoomStore((s) => s.joinedAt);
  const durationSecs = useMeetingRoomStore((s) => s.durationSecs);
  const tickDuration = useMeetingRoomStore((s) => s.tickDuration);

  useEffect(() => {
    if (!joinedAt) return;
    tickDuration();
    const interval = setInterval(tickDuration, 1000);
    return () => clearInterval(interval);
  }, [joinedAt, tickDuration]);

  return { durationSecs, joinedAt };
}
