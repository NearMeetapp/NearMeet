"use client";

import { useCallback, useEffect } from "react";
import {
  useMediaDevices as useLiveKitMediaDevices,
  useMediaDeviceSelect,
} from "@livekit/components-react";
import { createLocalTracks } from "livekit-client";

import { useDeviceStore } from "@/stores/device.store";

async function enumerateDevices(): Promise<{
  cameras: MediaDeviceInfo[];
  microphones: MediaDeviceInfo[];
  speakers: MediaDeviceInfo[];
}> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices) {
    return { cameras: [], microphones: [], speakers: [] };
  }
  const devices = await navigator.mediaDevices.enumerateDevices();
  return {
    cameras: devices.filter((d) => d.kind === "videoinput"),
    microphones: devices.filter((d) => d.kind === "audioinput"),
    speakers: devices.filter((d) => d.kind === "audiooutput"),
  };
}

export function useMediaDevicesManager() {
  const cameras = useLiveKitMediaDevices({ kind: "videoinput" });
  const microphones = useLiveKitMediaDevices({ kind: "audioinput" });
  const speakers = useLiveKitMediaDevices({ kind: "audiooutput" });

  const selectedCameraId = useDeviceStore((s) => s.selectedCameraId);
  const selectedMicrophoneId = useDeviceStore((s) => s.selectedMicrophoneId);
  const selectedSpeakerId = useDeviceStore((s) => s.selectedSpeakerId);
  const setDevices = useDeviceStore((s) => s.setDevices);
  const setSelectedCamera = useDeviceStore((s) => s.setSelectedCamera);
  const setSelectedMicrophone = useDeviceStore((s) => s.setSelectedMicrophone);
  const setSelectedSpeaker = useDeviceStore((s) => s.setSelectedSpeaker);
  const setRefreshing = useDeviceStore((s) => s.setRefreshing);

  const cameraSelect = useMediaDeviceSelect({ kind: "videoinput" });
  const micSelect = useMediaDeviceSelect({ kind: "audioinput" });

  useEffect(() => {
    setDevices({
      cameras: cameras ?? [],
      microphones: microphones ?? [],
      speakers: speakers ?? [],
    });
  }, [cameras, microphones, speakers, setDevices]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices) return;
    const handler = () => {
      void enumerateDevices().then(setDevices);
    };
    navigator.mediaDevices.addEventListener("devicechange", handler);
    return () => navigator.mediaDevices.removeEventListener("devicechange", handler);
  }, [setDevices]);

  const refreshDevices = useCallback(async () => {
    setRefreshing(true);
    try {
      await createLocalTracks({ audio: true, video: true }).then((tracks) => {
        tracks.forEach((t) => t.stop());
      });
      const listed = await enumerateDevices();
      setDevices(listed);
    } catch {
      const listed = await enumerateDevices();
      setDevices(listed);
    } finally {
      setRefreshing(false);
    }
  }, [setDevices, setRefreshing]);

  const switchCamera = useCallback(
    async (deviceId: string) => {
      setSelectedCamera(deviceId);
      await cameraSelect.setActiveMediaDevice(deviceId);
    },
    [cameraSelect, setSelectedCamera],
  );

  const switchMicrophone = useCallback(
    async (deviceId: string) => {
      setSelectedMicrophone(deviceId);
      await micSelect.setActiveMediaDevice(deviceId);
    },
    [micSelect, setSelectedMicrophone],
  );

  return {
    cameras: cameras ?? [],
    microphones: microphones ?? [],
    speakers: speakers ?? [],
    selectedCameraId: selectedCameraId ?? cameraSelect.activeDeviceId,
    selectedMicrophoneId: selectedMicrophoneId ?? micSelect.activeDeviceId,
    selectedSpeakerId,
    switchCamera,
    switchMicrophone,
    setSelectedSpeaker,
    refreshDevices,
  };
}

export { useMediaDevicesManager as useMediaDevices };
