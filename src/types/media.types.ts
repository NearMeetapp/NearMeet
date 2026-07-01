export type MediaDeviceKind = "videoinput" | "audioinput" | "audiooutput";

export type MediaTrackState = "idle" | "loading" | "enabled" | "disabled" | "error" | "permission_denied" | "lost";

export type LayoutViewMode = "gallery" | "speaker" | "spotlight" | "sidebar";

export type ConnectionQualityLevel = "excellent" | "good" | "fair" | "poor" | "lost" | "unknown";

export type ScreenShareType = "screen" | "window" | "tab" | null;

export interface GridLayoutConfig {
  columns: number;
  rows: number;
  tileCount: number;
  gap: number;
  aspectRatio: number;
}

export interface ParticipantTileMeta {
  identity: string;
  name: string;
  isLocal: boolean;
  isHost: boolean;
  isModerator: boolean;
  walletAddress?: string;
  isPinned: boolean;
  isSpeaking: boolean;
  isMuted: boolean;
  isCameraOff: boolean;
  isScreenSharing: boolean;
  isReconnecting: boolean;
  quality: ConnectionQualityLevel;
}

export interface MediaErrorInfo {
  code: string;
  message: string;
  recoverable: boolean;
}

export interface NetworkStats {
  uploadBitrateKbps: number | null;
  downloadBitrateKbps: number | null;
  rttMs: number | null;
  packetLoss: number | null;
  reconnectAttempts: number;
}
