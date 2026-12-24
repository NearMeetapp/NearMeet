import type { LocalParticipant } from "livekit-client";

const audioDefaults = {
  echoCancellation: true,
  noiseSuppression: true,
  autoGainControl: true,
};

const videoDefaults = {
  resolution: { width: 1280, height: 720, frameRate: 30 },
};

export async function setLocalMicrophone(
  participant: LocalParticipant,
  enabled: boolean,
  deviceId?: string | null,
): Promise<void> {
  if (!enabled) {
    await participant.setMicrophoneEnabled(false);
    return;
  }

  const base = { ...audioDefaults };
  try {
    await participant.setMicrophoneEnabled(true, deviceId ? { ...base, deviceId } : base);
  } catch (error) {
    if (!deviceId) throw error;
    await participant.setMicrophoneEnabled(true, base);
  }
}

export async function setLocalCamera(
  participant: LocalParticipant,
  enabled: boolean,
  deviceId?: string | null,
): Promise<void> {
  if (!enabled) {
    await participant.setCameraEnabled(false);
    return;
  }

  try {
    await participant.setCameraEnabled(true, deviceId ? { ...videoDefaults, deviceId } : videoDefaults);
  } catch (error) {
    if (!deviceId) throw error;
    await participant.setCameraEnabled(true, videoDefaults);
  }
}
