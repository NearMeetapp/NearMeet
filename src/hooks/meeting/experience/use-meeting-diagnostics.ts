"use client";

import { useEffect, useMemo } from "react";
import { useParticipants, useRoomContext } from "@livekit/components-react";
import { ConnectionState } from "livekit-client";

import { livekitPublicConfig } from "@/config/livekit";
import { useDiagnosticsStore } from "@/stores/diagnostics.store";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import { useMeetingStore } from "@/stores/meeting.store";
import { useMediaStore } from "@/stores/media.store";
import { useSettingsStore } from "@/stores/settings.store";
import type { MeetingQualityIssue } from "@/types/experience.types";

export function useMeetingDiagnostics() {
  const room = useRoomContext();
  const participants = useParticipants();
  const networkMetrics = useMeetingRoomStore((s) => s.networkMetrics);
  const reconnectAttempt = useMeetingRoomStore((s) => s.reconnectAttempt);
  const participantCount = useMeetingRoomStore((s) => s.participantCount);
  const setSnapshot = useDiagnosticsStore((s) => s.setSnapshot);
  const setQualityIssues = useDiagnosticsStore((s) => s.setQualityIssues);
  const snapshot = useDiagnosticsStore((s) => s.snapshot);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setSnapshot({
        latencyMs: networkMetrics.latencyMs,
        packetLoss: networkMetrics.packetLoss,
        jitterMs: networkMetrics.jitterMs,
        downloadKbps: networkMetrics.bitrateKbps,
        reconnectCount: reconnectAttempt,
        iceState: room?.state?.toString() ?? null,
        region: "auto",
        serverUrl: livekitPublicConfig.wsUrl,
        participantCount,
        trackCount: participants.length * 2,
      });
    }, 5000);
    return () => window.clearInterval(interval);
  }, [room, networkMetrics, reconnectAttempt, participantCount, participants.length, setSnapshot]);

  const qualityIssues = useMemo(() => {
    const issues: MeetingQualityIssue[] = [];
    const micState = useMediaStore.getState().micState;
    const cameraState = useMediaStore.getState().cameraState;

    if (networkMetrics.latencyMs && networkMetrics.latencyMs > 300) {
      issues.push({
        id: "latency",
        severity: "warning",
        message: "High latency detected",
        recommendation: "Move closer to your router or disable HD video.",
      });
    }
    if (networkMetrics.packetLoss && networkMetrics.packetLoss > 5) {
      issues.push({
        id: "packet-loss",
        severity: "error",
        message: "High packet loss",
        recommendation: "Check your network connection or switch to audio only.",
      });
    }
    if (micState === "disabled") {
      issues.push({ id: "mic-off", severity: "info", message: "Microphone is off" });
    }
    if (cameraState === "disabled") {
      issues.push({ id: "camera-off", severity: "info", message: "Camera is off" });
    }
    if (room?.state === ConnectionState.Reconnecting) {
      issues.push({ id: "reconnecting", severity: "warning", message: "Reconnecting to meeting…" });
    }
    return issues;
  }, [networkMetrics, room?.state]);

  useEffect(() => {
    setQualityIssues(qualityIssues);
  }, [qualityIssues, setQualityIssues]);

  return { snapshot, qualityIssues };
}

export function useMeetingInfo() {
  const meetingId = useMeetingRoomStore((s) => s.meetingId);
  const meetingCode = useMeetingRoomStore((s) => s.meetingCode);
  const meetingTitle = useMeetingRoomStore((s) => s.meetingTitle);
  const roomSid = useMeetingRoomStore((s) => s.roomSid);
  const joinedAt = useMeetingRoomStore((s) => s.joinedAt);
  const durationSecs = useMeetingRoomStore((s) => s.durationSecs);
  const participantCount = useMeetingRoomStore((s) => s.participantCount);
  const networkQuality = useMeetingRoomStore((s) => s.networkQuality);
  const isHost = useMeetingStore((s) => s.isHost);

  return {
    meetingId,
    meetingCode,
    meetingTitle,
    roomSid,
    joinedAt,
    durationSecs,
    participantCount,
    networkQuality,
    isHost,
    serverUrl: livekitPublicConfig.wsUrl,
    region: "auto",
  };
}

export function useAccessibility() {
  const reduceMotion = useSettingsStore((s) => s.reduceMotion);
  const highContrast = useSettingsStore((s) => s.highContrast);
  return { reduceMotion, highContrast };
}
