export type SettingsTab =
  | "general"
  | "video"
  | "audio"
  | "devices"
  | "appearance"
  | "notifications"
  | "accessibility"
  | "shortcuts"
  | "connection"
  | "about";

export type RecordingUiStatus =
  | "idle"
  | "starting"
  | "recording"
  | "stopping"
  | "processing"
  | "completed"
  | "failed";

export type VideoQualityPreset = "auto" | "low" | "medium" | "high" | "hd";

export type AppearanceTheme = "system" | "light" | "dark";

export interface MeetingSettingsPreferences {
  mirrorVideo: boolean;
  hdVideo: boolean;
  videoQuality: VideoQualityPreset;
  autoVideoQuality: boolean;
  frameRate: 15 | 24 | 30;
  noiseSuppression: boolean;
  echoCancellation: boolean;
  autoGainControl: boolean;
  micSensitivity: number;
  inputVolume: number;
  outputVolume: number;
  appearance: AppearanceTheme;
  reduceMotion: boolean;
  highContrast: boolean;
  captionsEnabled: boolean;
  captionLanguage: string;
  meetingNotifications: boolean;
  recordingNotifications: boolean;
}

export interface ShortcutDefinition {
  id: string;
  keys: string;
  label: string;
  category: "media" | "navigation" | "meeting";
}

export interface DiagnosticsSnapshot {
  latencyMs: number | null;
  packetLoss: number | null;
  uploadKbps: number | null;
  downloadKbps: number | null;
  jitterMs: number | null;
  reconnectCount: number;
  iceState: string | null;
  region: string | null;
  serverUrl: string | null;
  fps: number | null;
  trackCount: number;
  participantCount: number;
  updatedAt: string;
}

export interface MeetingQualityIssue {
  id: string;
  severity: "info" | "warning" | "error";
  message: string;
  recommendation?: string;
}

export interface BrowserSupportInfo {
  supported: boolean;
  browser: string;
  warnings: string[];
}
