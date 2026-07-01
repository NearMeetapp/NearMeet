"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useParticipants, useRoomContext } from "@livekit/components-react";

import { resetMeetingSession, useMeetingRoomStore } from "@/stores";
import { useMeetingConnection, useNetworkMonitor } from "./use-meeting-connection";
import { useMeetingDuration } from "./use-room-initialization";

export function useRoomStatus() {
  const lifecycleState = useMeetingRoomStore((s) => s.lifecycleState);
  const connectionState = useMeetingRoomStore((s) => s.connectionState);
  const meetingStatus = useMeetingRoomStore((s) => s.meetingStatus);
  const isLive = useMeetingRoomStore((s) => s.isLive);
  const isLocked = useMeetingRoomStore((s) => s.isLocked);
  const participantCount = useMeetingRoomStore((s) => s.participantCount);
  const networkQuality = useMeetingRoomStore((s) => s.networkQuality);

  return {
    lifecycleState,
    connectionState,
    meetingStatus,
    isLive,
    isLocked,
    participantCount,
    networkQuality,
  };
}

export function useMeetingLifecycle(onLeave?: () => void) {
  const router = useRouter();
  const setLifecycleState = useMeetingRoomStore((s) => s.setLifecycleState);
  const setConnectionState = useMeetingRoomStore((s) => s.setConnectionState);
  const setLoadingStage = useMeetingRoomStore((s) => s.setLoadingStage);

  const leaveMeeting = useCallback(() => {
    setLifecycleState("left");
    setConnectionState("disconnected");
    setLoadingStage(null);
    resetMeetingSession();
    useMeetingRoomStore.getState().reset();
    onLeave?.();
    router.push("/dashboard");
  }, [onLeave, router, setConnectionState, setLifecycleState, setLoadingStage]);

  const endMeeting = useCallback(() => {
    setLifecycleState("ended");
    leaveMeeting();
  }, [leaveMeeting, setLifecycleState]);

  return { leaveMeeting, endMeeting };
}

export function useMeetingRoom() {
  const room = useRoomContext();
  const participants = useParticipants();
  const setParticipantCount = useMeetingRoomStore((s) => s.setParticipantCount);
  const { connectionState, handleConnectionStateChanged, startConnectionTimeout } =
    useMeetingConnection();
  useMeetingDuration();
  useNetworkMonitor(connectionState === "connected");

  useEffect(() => {
    if (!room) return;
    const handler = () => handleConnectionStateChanged(room.state);
    handler();
    room.on("connectionStateChanged", handler);
    return () => {
      room.off("connectionStateChanged", handler);
    };
  }, [room, handleConnectionStateChanged]);

  useEffect(() => {
    setParticipantCount(participants.length);
  }, [participants.length, setParticipantCount]);

  useEffect(() => {
    startConnectionTimeout();
  }, [startConnectionTimeout]);

  return {
    room,
    participants,
    connectionState,
  };
}
