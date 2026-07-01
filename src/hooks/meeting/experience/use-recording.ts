"use client";

import { useCallback, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";

import { featureFlags } from "@/config/features";
import { useMeetingStore } from "@/stores/meeting.store";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import { useRecordingStore } from "@/stores/recording.store";
import { useSettingsStore } from "@/stores/settings.store";
import { notify } from "@/lib/toast";

export function useRecordingStatus() {
  const status = useRecordingStore((s) => s.status);
  const durationSecs = useRecordingStore((s) => s.durationSecs);
  const error = useRecordingStore((s) => s.error);
  const isRecording = status === "recording" || status === "starting";
  return { status, durationSecs, error, isRecording };
}

export function useRecording() {
  const meetingId = useMeetingRoomStore((s) => s.meetingId);
  const isHost = useMeetingStore((s) => s.isHost);
  const status = useRecordingStore((s) => s.status);
  const egressId = useRecordingStore((s) => s.egressId);
  const setStatus = useRecordingStore((s) => s.setStatus);
  const setRecordingMeta = useRecordingStore((s) => s.setRecordingMeta);
  const setError = useRecordingStore((s) => s.setError);
  const tickDuration = useRecordingStore((s) => s.tickDuration);
  const recordingNotifications = useSettingsStore((s) => s.recordingNotifications);

  useEffect(() => {
    if (status !== "recording") return;
    const id = window.setInterval(tickDuration, 1000);
    return () => window.clearInterval(id);
  }, [status, tickDuration]);

  const startMutation = useMutation({
    mutationFn: async () => {
      if (!meetingId) throw new Error("No meeting");
      const { startLiveKitRecordingAction } = await import("@/actions/livekit.actions");
      const result = await startLiveKitRecordingAction({ meetingId, mode: "composite" });
      return result.data as {
        record: { id: string };
        egress: { egressId: string };
      };
    },
    onMutate: () => setStatus("starting"),
    onSuccess: (data) => {
      setStatus("recording");
      setRecordingMeta({
        recordingId: data.record.id,
        egressId: data.egress.egressId,
        startedAt: new Date().toISOString(),
      });
      setError(null);
      if (recordingNotifications) notify.meeting("Recording started");
    },
    onError: (e) => {
      setStatus("failed");
      setError(e instanceof Error ? e.message : "Recording failed");
      notify.error("Failed to start recording");
    },
  });

  const stopMutation = useMutation({
    mutationFn: async () => {
      if (!meetingId || !egressId) throw new Error("No active recording");
      const { stopLiveKitRecordingAction } = await import("@/actions/livekit.actions");
      return stopLiveKitRecordingAction({ meetingId, egressId });
    },
    onMutate: () => setStatus("stopping"),
    onSuccess: () => {
      setStatus("processing");
      if (recordingNotifications) notify.meeting("Recording stopped — processing");
      window.setTimeout(() => useRecordingStore.getState().setStatus("completed"), 3000);
    },
    onError: (e) => {
      setStatus("failed");
      setError(e instanceof Error ? e.message : "Stop failed");
      notify.error("Failed to stop recording");
    },
  });

  const startRecording = useCallback(() => {
    if (!featureFlags.recording) {
      notify.warning("Recording is disabled");
      return;
    }
    if (!isHost) {
      notify.error("Only the host can start recording");
      return;
    }
    startMutation.mutate();
  }, [isHost, startMutation]);

  const stopRecording = useCallback(() => {
    stopMutation.mutate();
  }, [stopMutation]);

  const toggleRecording = useCallback(() => {
    if (status === "recording" || status === "starting") stopRecording();
    else startRecording();
  }, [status, startRecording, stopRecording]);

  return {
    canRecord: isHost && featureFlags.recording,
    startRecording,
    stopRecording,
    toggleRecording,
    isPending: startMutation.isPending || stopMutation.isPending,
  };
}

export { formatRecordingDuration } from "@/utils/experience/recording-format";
