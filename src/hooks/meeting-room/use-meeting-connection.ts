"use client";

import { useCallback, useEffect, useRef } from "react";
import { ConnectionState } from "livekit-client";

import {
  CONNECTION_TIMEOUT_MS,
  RECONNECT_BASE_DELAY_MS,
  RECONNECT_MAX_ATTEMPTS,
  RECONNECT_MAX_DELAY_MS,
} from "@/lib/meeting-room/constants";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import type { MeetingConnectionState } from "@/types/meeting-room.types";

function mapLiveKitConnection(state: ConnectionState): MeetingConnectionState {
  switch (state) {
    case ConnectionState.Connected:
      return "connected";
    case ConnectionState.Connecting:
      return "connecting";
    case ConnectionState.Reconnecting:
      return "reconnecting";
    case ConnectionState.SignalReconnecting:
      return "signal_reconnecting";
    default:
      return "disconnected";
  }
}

export function useReconnect(onReconnect: () => void) {
  const reconnectAttempt = useMeetingRoomStore((s) => s.reconnectAttempt);
  const setReconnectAttempt = useMeetingRoomStore((s) => s.setReconnectAttempt);
  const setReconnectCountdown = useMeetingRoomStore((s) => s.setReconnectCountdown);
  const setLifecycleState = useMeetingRoomStore((s) => s.setLifecycleState);
  const setConnectionState = useMeetingRoomStore((s) => s.setConnectionState);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const cancelledRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
    timerRef.current = null;
    countdownRef.current = null;
  }, []);

  const cancelReconnect = useCallback(() => {
    cancelledRef.current = true;
    clearTimers();
    setReconnectCountdown(null);
    setReconnectAttempt(0);
    setLifecycleState("left");
    setConnectionState("disconnected");
  }, [clearTimers, setConnectionState, setLifecycleState, setReconnectAttempt, setReconnectCountdown]);

  const scheduleReconnect = useCallback(() => {
    if (cancelledRef.current) return;
    if (reconnectAttempt >= RECONNECT_MAX_ATTEMPTS) {
      setLifecycleState("disconnected");
      return;
    }

    const nextAttempt = reconnectAttempt + 1;
    const delay = Math.min(
      RECONNECT_BASE_DELAY_MS * 2 ** reconnectAttempt,
      RECONNECT_MAX_DELAY_MS,
    );
    const countdownSecs = Math.ceil(delay / 1000);

    setReconnectAttempt(nextAttempt);
    setLifecycleState("reconnecting");
    setConnectionState("reconnecting");
    setReconnectCountdown(countdownSecs);

    countdownRef.current = setInterval(() => {
      const current = useMeetingRoomStore.getState().reconnectCountdown;
      if (current === null || current <= 1) {
        setReconnectCountdown(null);
        return;
      }
      setReconnectCountdown(current - 1);
    }, 1000);

    timerRef.current = setTimeout(() => {
      clearTimers();
      setReconnectCountdown(null);
      onReconnect();
    }, delay);
  }, [
    reconnectAttempt,
    clearTimers,
    onReconnect,
    setConnectionState,
    setLifecycleState,
    setReconnectAttempt,
    setReconnectCountdown,
  ]);

  const manualReconnect = useCallback(() => {
    cancelledRef.current = false;
    clearTimers();
    setReconnectCountdown(null);
    onReconnect();
  }, [clearTimers, onReconnect, setReconnectCountdown]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  return {
    scheduleReconnect,
    manualReconnect,
    cancelReconnect,
    reconnectAttempt,
  };
}

export function useMeetingConnection() {
  const setConnectionState = useMeetingRoomStore((s) => s.setConnectionState);
  const setLifecycleState = useMeetingRoomStore((s) => s.setLifecycleState);
  const setLoadingStage = useMeetingRoomStore((s) => s.setLoadingStage);
  const setJoinedAt = useMeetingRoomStore((s) => s.setJoinedAt);
  const setIsLive = useMeetingRoomStore((s) => s.setIsLive);
  const connectionState = useMeetingRoomStore((s) => s.connectionState);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleConnectionStateChanged = useCallback(
    (state: ConnectionState) => {
      const mapped = mapLiveKitConnection(state);
      setConnectionState(mapped);

      if (state === ConnectionState.Connected) {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setLifecycleState("connected");
        setLoadingStage("connected");
        setJoinedAt(new Date().toISOString());
        setIsLive(true);
      } else if (state === ConnectionState.Reconnecting || state === ConnectionState.SignalReconnecting) {
        setLifecycleState("reconnecting");
      } else if (state === ConnectionState.Disconnected) {
        setIsLive(false);
      }
    },
    [setConnectionState, setIsLive, setJoinedAt, setLifecycleState, setLoadingStage],
  );

  const startConnectionTimeout = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      const current = useMeetingRoomStore.getState().connectionState;
      if (current !== "connected") {
        setLifecycleState("disconnected");
      }
    }, CONNECTION_TIMEOUT_MS);
  }, [setLifecycleState]);

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    [],
  );

  return {
    connectionState,
    handleConnectionStateChanged,
    startConnectionTimeout,
  };
}

export function useNetworkMonitor(enabled: boolean) {
  const setNetworkMetrics = useMeetingRoomStore((s) => s.setNetworkMetrics);

  useEffect(() => {
    if (!enabled) return;

    const interval = setInterval(() => {
      const connection = (navigator as Navigator & { connection?: { rtt?: number; downlink?: number } })
        .connection;
      const latencyMs = connection?.rtt ?? null;
      const downlink = connection?.downlink ?? null;
      let quality: "excellent" | "good" | "poor" | "unknown" = "unknown";
      if (latencyMs !== null) {
        if (latencyMs < 100) quality = "excellent";
        else if (latencyMs < 250) quality = "good";
        else quality = "poor";
      }
      setNetworkMetrics({
        latencyMs,
        bitrateKbps: downlink !== null ? Math.round(downlink * 1000) : null,
        quality,
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [enabled, setNetworkMetrics]);
}
