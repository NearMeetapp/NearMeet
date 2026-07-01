export const APP_NAME = "NearMeet";
export const MEETING_CODE_LENGTH = 9;
export const MEETING_CODE_SEPARATOR = "-";
export const DEFAULT_MAX_PARTICIPANTS = 50;
export const DEFAULT_MEETING_DURATION_HOURS = 24;
export const JWT_COOKIE_NAME = "nearmeet-session";
export const NONCE_EXPIRY_MINUTES = 5;
export const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX ?? 100);
export const RATE_LIMIT_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60000);

export const MEETING_CONTROLS = {
  CAMERA: "camera",
  MIC: "mic",
  SCREEN_SHARE: "screen_share",
  RECORD: "record",
  RAISE_HAND: "raise_hand",
  CHAT: "chat",
  PARTICIPANTS: "participants",
  LEAVE: "leave",
  FULLSCREEN: "fullscreen",
  COPY_INVITE: "copy_invite",
} as const;

export type MeetingControl = (typeof MEETING_CONTROLS)[keyof typeof MEETING_CONTROLS];
